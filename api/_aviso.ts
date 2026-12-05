import * as webpush from "web-push";
import { z } from "zod";
import type { getRedis } from "./_redis.js";

/** Aviso no celular do dono quando alguém tenta entrar no painel sem ser admin (Web Push). */

type Redis = NonNullable<ReturnType<typeof getRedis>>;
const K_PUSH = "dexlab:admin:push";

export const inscricaoEsquema = z.object({
  endpoint: z.url().startsWith("https://").max(1000),
  keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }),
});
type Inscricao = z.infer<typeof inscricaoEsquema>;

export const chavePublica = () => process.env.VAPID_PUBLIC_KEY ?? null;

/** Guarda o aparelho do admin (no máximo 10). */
export async function inscreverAviso(redis: Redis, inscricao: Inscricao) {
  const valor = JSON.stringify(inscricao);
  await redis.lrem(K_PUSH, 0, valor);
  await redis.lpush(K_PUSH, valor);
  await redis.ltrim(K_PUSH, 0, 9);
}

/** Avisa os aparelhos do admin. No máximo 1 aviso por conta por hora; nunca lança erro. */
export async function avisarTentativa(redis: Redis, t: { uid: string; email: string | null; ip: string }) {
  try {
    const publica = chavePublica();
    const privada = process.env.VAPID_PRIVATE_KEY;
    if (!publica || !privada) return;
    const novo = await redis.set(`dexlab:admin:alerta:${t.uid}`, 1, { nx: true, ex: 3600 });
    if (novo !== "OK") return;
    const lista = await redis.lrange(K_PUSH, 0, 9);
    if (!lista.length) return;
    webpush.setVapidDetails("https://dex-lab.vercel.app", publica, privada);
    const carga = JSON.stringify({ titulo: "Tentativa de entrar no painel", corpo: `${t.email ?? "Conta sem e-mail"} · IP ${t.ip}`, url: "/admin" });
    await Promise.all(
      lista.map(async (raw) => {
        const i = (typeof raw === "string" ? JSON.parse(raw) : raw) as Inscricao;
        try {
          await webpush.sendNotification(i, carga, { TTL: 3600, urgency: "high" });
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) await redis.lrem(K_PUSH, 0, JSON.stringify(i));
        }
      }),
    );
  } catch {
    // Aviso é extra: falhar aqui nunca pode atrapalhar a resposta.
  }
}
