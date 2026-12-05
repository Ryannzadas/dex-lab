import type { SyncData } from "../src/lib/sync-merge.js";
import { adminEmails, isAdmin, json, PROJECT_ID, tokenOf } from "./_auth.js";
import { avisarTentativa, chavePublica, inscreverAviso, inscricaoEsquema } from "./_aviso.js";
import { HIDE_AFTER_REPORTS, loadModeration, MOD } from "./_moderacao.js";
import { getRedis } from "./_redis.js";
import { ipDe } from "./_seguranca.js";

/**
 * /api/admin — painel de moderação (só para os e-mails em ADMIN_EMAIL, confirmados).
 * GET ?eu=1 (login): só diz se esta conta é de moderação (para mostrar o atalho no menu).
 * GET: denúncias agrupadas por time, com o time, os motivos e a situação; contas bloqueadas.
 * POST { acao, chave?, id?, handle?, uid? }:
 *   "liberar" (volta para a vitrine e não some mais com denúncias), "ocultar" (esconde de vez),
 *   "ignorar" (tira da lista), "bloquear" (tira o perfil público e impede de voltar), "desbloquear",
 *   "avisos" { inscricao } (este aparelho recebe aviso no celular quando alguém tenta entrar no painel).
 * GET ?backup=1: baixa uma cópia de todos os dados do Dex Lab no Redis (menos fotos enviadas e contadores).
 * Toda ação fica no registro, e toda tentativa de entrar no painel sem ser dono fica em "tentativas".
 */

type Report = { id: string; handle?: string; time?: string; desafio?: string; motivo: string; em: string };
type Member = { id: number };
type Redis = NonNullable<ReturnType<typeof getRedis>>;

const parse = <T>(raw: unknown): T | null => (typeof raw === "string" ? (JSON.parse(raw) as T) : ((raw as T) ?? null));

async function hashId(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest).slice(0, 9), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function guard(request: Request) {
  const redis = getRedis();
  if (!redis || !PROJECT_ID) return { error: json({ erro: "Indisponível." }, 503) };
  const token = await tokenOf(request);
  if (!token) return { error: json({ erro: "Entre com sua conta." }, 401) };
  if (!isAdmin(token)) {
    // Guarda quem tentou entrar no painel sem ser dono (pista de invasão).
    await redis.lpush(K_TRIES, JSON.stringify({ email: token.email, uid: token.uid, ip: ipDe(request), em: new Date().toISOString() }));
    await redis.ltrim(K_TRIES, 0, 99);
    await avisarTentativa(redis, { uid: token.uid, email: token.email, ip: ipDe(request) });
    return { error: json({ erro: "Só o dono do app pode ver esta página." }, 403) };
  }
  return { redis, token };
}

/** Acha o dono e o time denunciado. */
async function detailsOf(redis: Redis, r: Report) {
  if (r.desafio) {
    const all = (await redis.hgetall<Record<string, unknown>>(`dexlab:desafio:${r.desafio}:entradas`)) ?? {};
    for (const [uid, raw] of Object.entries(all)) {
      if ((await hashId(`${r.desafio}:${uid}`)) !== r.id) continue;
      const e = parse<{ handle: string; name: string; team: { name: string; members: Member[] } }>(raw);
      return e ? { uid, handle: e.handle, name: e.name, team: e.team.name, members: e.team.members.map((m) => m.id) } : null;
    }
    return null;
  }
  const uid = r.handle ? await redis.get<string>(`dexlab:perfil:nome:${r.handle}`) : null;
  if (!uid) return null;
  const [rawProfile, rawTimes] = await redis.mget<unknown[]>(`dexlab:perfil:uid:${uid}`, `dexlab:times:fb:${uid}`);
  const profile = parse<{ handle: string; name: string; bio: string }>(rawProfile);
  const team = parse<SyncData>(rawTimes)?.teams.find((t) => t.id === r.time);
  return {
    uid,
    handle: profile?.handle ?? r.handle ?? "",
    name: profile?.name ?? "",
    bio: profile?.bio ?? "",
    team: team?.name ?? "(time apagado)",
    members: ((team?.members ?? []) as Member[]).map((m) => m.id),
  };
}

export async function GET(request: Request) {
  if (new URL(request.url).searchParams.has("eu")) {
    const token = await tokenOf(request);
    if (!token) return json({ erro: "Entre com sua conta." }, 401);
    // Diagnóstico só da própria conta: o e-mail dela, se está confirmado e se a variável chegou ao servidor.
    return json({ admin: isAdmin(token), email: token.email, verificado: token.emailVerified, configurado: adminEmails().length > 0 });
  }
  const g = await guard(request);
  if (g.error) return g.error;
  const redis = g.redis;
  if (new URL(request.url).searchParams.has("backup")) return backup(redis, g.token.email);

  const [rawReports, mod, resolved, rawLog, rawTries] = await Promise.all([
    redis.lrange(K_REPORTS, 0, 299),
    loadModeration(redis),
    redis.hgetall<Record<string, number>>(MOD.resolved),
    redis.lrange(K_LOG, 0, 49),
    redis.lrange(K_TRIES, 0, 19),
  ]);
  const groups = new Map<string, { chave: string; report: Report; motivos: Record<string, number>; total: number; ultima: string }>();
  for (const raw of rawReports) {
    const r = parse<Report>(raw);
    if (!r?.id) continue;
    const chave = `${r.desafio ? `desafio:${r.desafio}` : "vitrine"}:${r.id}`;
    const g2 = groups.get(chave) ?? { chave, report: r, motivos: {}, total: 0, ultima: r.em };
    g2.motivos[r.motivo] = (g2.motivos[r.motivo] ?? 0) + 1;
    g2.total += 1;
    if (r.em > g2.ultima) g2.ultima = r.em;
    groups.set(chave, g2);
  }

  // Some da lista o que já foi resolvido, a não ser que tenham chegado denúncias novas depois.
  const open = [...groups.values()].filter((g2) => g2.total > Number(resolved?.[g2.chave] ?? 0));
  const items = await Promise.all(
    open.map(async (g2) => {
      const reporters = await redis.scard(
        g2.report.desafio ? `dexlab:desafio:${g2.report.desafio}:denuncias:${g2.report.id}` : `dexlab:vitrine:denuncias:${g2.report.id}`,
      );
      const hidden = mod.hidden.has(g2.report.id) || (!mod.cleared.has(g2.report.id) && reporters >= HIDE_AFTER_REPORTS);
      return {
        chave: g2.chave,
        id: g2.report.id,
        onde: g2.report.desafio ? "desafio" : "vitrine",
        motivos: g2.motivos,
        total: g2.total,
        ultima: g2.ultima,
        escondido: hidden,
        detalhes: await detailsOf(redis, g2.report).catch(() => null),
      };
    }),
  );
  items.sort((a, b) => b.ultima.localeCompare(a.ultima));

  const blockedUids = [...mod.blocked];
  const blockedProfiles = blockedUids.length ? await redis.mget<unknown[]>(...blockedUids.map((u) => `dexlab:mod:bloqueado:${u}`)) : [];
  const bloqueados = blockedUids.map((uid, i) => ({ uid, ...(parse<{ handle: string; name: string; em: string }>(blockedProfiles[i]) ?? { handle: "", name: "", em: "" }) }));

  const registro = rawLog.flatMap((raw) => parse<LogEntry>(raw) ?? []);
  const tentativas = rawTries.flatMap((raw) => parse<{ email: string | null; ip: string; em: string }>(raw) ?? []);
  const travado = ["1", "true", "sim", "on"].includes((process.env.SOMENTE_LEITURA ?? "").trim().toLowerCase());
  return json({ denuncias: items, bloqueados, registro, tentativas, travado, vapid: chavePublica() });
}

const K_REPORTS = "dexlab:denuncias";
const K_LOG = "dexlab:admin:registro";
const K_TRIES = "dexlab:admin:tentativas";
type LogEntry = { acao: string; quem: string | null; alvo: string | null; em: string };

// Fora do backup: fotos (grandes; a pessoa envia de novo) e contadores que expiram sozinhos.
const SKIP = [/^dexlab:avatar:/, /^dexlab:limite:/, /^dexlab:ia:/, /^dexlab:denuncia-anonima:/, /^dexlab:vitrine:copiou:/];

/** Cópia de todos os dados do Dex Lab, para baixar e guardar (e restaurar se algo for apagado). */
async function backup(redis: Redis, quem: string | null) {
  const keys: string[] = [];
  let cursor: string | number = 0;
  do {
    const [next, batch]: [string | number, string[]] = await redis.scan(cursor, { match: "dexlab:*", count: 500 });
    keys.push(...batch.filter((k) => !SKIP.some((re) => re.test(k))));
    cursor = next;
  } while (String(cursor) !== "0");
  keys.sort();

  const dados: Record<string, { tipo: string; valor: unknown; expira?: number }> = {};
  for (let i = 0; i < keys.length; i += 50) {
    const lote = keys.slice(i, i + 50);
    const tipos = await Promise.all(lote.map((k) => redis.type(k)));
    const ttls = await Promise.all(lote.map((k) => redis.ttl(k)));
    const valores = await Promise.all(
      lote.map((k, j) => {
        switch (tipos[j]) {
          case "string":
            return redis.get(k);
          case "set":
            return redis.smembers(k);
          case "hash":
            return redis.hgetall(k);
          case "list":
            return redis.lrange(k, 0, -1);
          case "zset":
            return redis.zrange(k, 0, -1, { withScores: true });
          default:
            return Promise.resolve(null);
        }
      }),
    );
    lote.forEach((k, j) => {
      dados[k] = { tipo: tipos[j], valor: valores[j], ...(ttls[j] > 0 ? { expira: ttls[j] } : {}) };
    });
  }
  await log(redis, { acao: "backup", quem, alvo: `${keys.length} chaves`, em: new Date().toISOString() });
  const dia = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify({ geradoEm: new Date().toISOString(), chaves: keys.length, dados }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="dexlab-backup-${dia}.json"`,
      "cache-control": "no-store",
    },
  });
}

async function log(redis: Redis, entry: LogEntry) {
  await redis.lpush(K_LOG, JSON.stringify(entry));
  await redis.ltrim(K_LOG, 0, 499);
}

export async function POST(request: Request) {
  const g = await guard(request);
  if (g.error) return g.error;
  const redis = g.redis;
  let body: { acao?: string; chave?: string; id?: string; handle?: string; uid?: string; total?: number; inscricao?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ erro: "Dados inválidos." }, 400);
  }
  // Toda ação que deu certo vai para o registro (quem fez, o quê, em quem e quando).
  const ok = async () => {
    await log(redis, { acao: String(body.acao), quem: g.token.email, alvo: body.uid ?? body.handle ?? body.id ?? body.chave ?? null, em: new Date().toISOString() });
    return json({ ok: true });
  };
  const resolve = () => (body.chave ? redis.hset(MOD.resolved, { [body.chave]: Number(body.total) || 1 }) : Promise.resolve(0));

  switch (body.acao) {
    case "avisos": {
      // Este aparelho passa a receber aviso de tentativa de entrar no painel.
      const p = inscricaoEsquema.safeParse(body.inscricao);
      if (!p.success) break;
      await inscreverAviso(redis, p.data);
      await log(redis, { acao: "avisos", quem: g.token.email, alvo: null, em: new Date().toISOString() });
      return json({ ok: true });
    }
    case "liberar":
      if (!body.id) break;
      await Promise.all([redis.sadd(MOD.cleared, body.id), redis.srem(MOD.hidden, body.id), resolve()]);
      return ok();
    case "ocultar":
      if (!body.id) break;
      await Promise.all([redis.sadd(MOD.hidden, body.id), redis.srem(MOD.cleared, body.id), resolve()]);
      return ok();
    case "ignorar":
      await resolve();
      return ok();
    case "bloquear": {
      const uid = body.uid ?? (body.handle ? await redis.get<string>(`dexlab:perfil:nome:${body.handle.toLowerCase()}`) : null);
      if (!uid) return json({ erro: "Conta não encontrada." }, 404);
      const profile = parse<{ handle: string; name: string }>(await redis.get(`dexlab:perfil:uid:${uid}`));
      await redis.sadd(MOD.blocked, uid);
      await redis.set(`dexlab:mod:bloqueado:${uid}`, JSON.stringify({ handle: profile?.handle ?? body.handle ?? "", name: profile?.name ?? "", em: new Date().toISOString() }));
      // Tira o perfil público do ar (o nome fica livre) e a inscrição no desafio desta semana.
      if (profile?.handle) await redis.del(`dexlab:perfil:nome:${profile.handle}`);
      await redis.del(`dexlab:perfil:uid:${uid}`);
      const keys: string[] = [];
      let cursor: string | number = 0;
      do {
        const [next, batch]: [string | number, string[]] = await redis.scan(cursor, { match: "dexlab:desafio:*:entradas", count: 200 });
        keys.push(...batch);
        cursor = next;
      } while (String(cursor) !== "0");
      await Promise.all(keys.map((k) => redis.hdel(k, uid)));
      await resolve();
      return ok();
    }
    case "desbloquear":
      if (!body.uid) break;
      await Promise.all([redis.srem(MOD.blocked, body.uid), redis.del(`dexlab:mod:bloqueado:${body.uid}`)]);
      return ok();
  }
  return json({ erro: "Ação inválida." }, 400);
}
