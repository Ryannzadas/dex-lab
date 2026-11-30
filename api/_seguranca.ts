/**
 * Proteções comuns das rotas da API: modo trava, limite de envios e fotos de perfil confiáveis.
 * Sem dependências de rede, para poder testar sozinho.
 */

type Contador = {
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
};

const resposta = (erro: string, status: number) => Response.json({ erro }, { status, headers: { "cache-control": "no-store" } });

/**
 * Modo trava: com a variável SOMENTE_LEITURA=1 na Vercel, o site continua no ar só para leitura.
 * Ninguém salva, apaga, curte, denuncia ou usa a IA até a variável sair. O painel /admin continua funcionando.
 */
export function travado(): Response | null {
  const valor = (process.env.SOMENTE_LEITURA ?? "").trim().toLowerCase();
  if (!["1", "true", "sim", "on"].includes(valor)) return null;
  return resposta("O Dex Lab está em manutenção e só aceita consultas agora. Tente de novo mais tarde.", 503);
}

/**
 * Limite de envios por pessoa numa janela de tempo (contador no Redis que expira sozinho).
 * Devolve uma resposta 429 quando passa do limite; senão, null.
 */
export async function limitar(redis: Contador, acao: string, quem: string, max: number, janelaSeg: number): Promise<Response | null> {
  const janela = Math.floor(Date.now() / 1000 / janelaSeg);
  const key = `dexlab:limite:${acao}:${quem}:${janela}`;
  const n = await redis.incr(key);
  if (n === 1) await redis.expire(key, janelaSeg + 60);
  if (n > max) return resposta("Você fez isso vezes demais em pouco tempo. Espere um pouco e tente de novo.", 429);
  return null;
}

/** IP de quem chamou (a Vercel põe o IP real no começo do x-forwarded-for). */
export const ipDe = (request: Request) => (request.headers.get("x-forwarded-for") ?? "anon").split(",")[0].trim();

/**
 * Foto de perfil só de lugares confiáveis: a foto enviada ao próprio Dex Lab (/api/avatar),
 * a foto da conta Google e os sprites da PokeAPI. Qualquer outro link vira null (mostra a inicial).
 */
export function fotoSegura(foto: unknown, hostAtual?: string): string | null {
  if (typeof foto !== "string" || foto.length > 500) return null;
  let url: URL;
  try {
    url = new URL(foto);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  if (host.endsWith(".googleusercontent.com")) return foto;
  if (host === "raw.githubusercontent.com" && url.pathname.startsWith("/PokeAPI/sprites/")) return foto;
  const site = (process.env.SITE_HOSTS ?? "dex-lab.vercel.app")
    .toLowerCase()
    .split(/[,\s]+/)
    .filter(Boolean);
  // Só o domínio oficial (ou o do próprio deploy que recebeu o pedido): um "dex-lab-qualquer.vercel.app" pode ser de outra pessoa.
  const proprio = site.includes(host) || (!!hostAtual && host === hostAtual.toLowerCase());
  if (proprio && url.pathname === "/api/avatar" && /^[A-Za-z0-9]{10,128}$/.test(url.searchParams.get("u") ?? "")) return foto;
  return null;
}
