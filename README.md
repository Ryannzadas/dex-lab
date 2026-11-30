<div align="center">

<img src="./.github/readme/banner.webp" alt="Dex Lab: o laboratório do seu time Pokémon" width="100%" />

<p>
  <a href="https://dex-lab.vercel.app"><img src="https://img.shields.io/badge/Abrir_o_laboratório-dex--lab.vercel.app-f97316?style=for-the-badge&logo=vercel&logoColor=white" alt="Abrir o Dex Lab" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_v4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/React_Spring-1c1917?style=flat-square&logo=react&logoColor=white" alt="React Spring" />
  <img src="https://img.shields.io/badge/PokéAPI-EF5350?style=flat-square" alt="PokéAPI" />
  <img src="https://img.shields.io/badge/Groq_·_gpt--oss--120b-F55036?style=flat-square" alt="Groq" />
  <img src="https://img.shields.io/badge/Firebase_Auth-DD2C00?style=flat-square&logo=firebase&logoColor=white" alt="Firebase Auth" />
  <img src="https://img.shields.io/badge/Upstash_Redis-00E9A3?style=flat-square&logo=upstash&logoColor=black" alt="Upstash Redis" />
  <img src="https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white" alt="PWA" />
</p>

</div>

---

## A ideia

Montar um time Pokémon costuma ser um trabalho de várias abas: uma Pokédex, uma tabela de tipos, uma calculadora, um guia dos líderes. O **Dex Lab** junta tudo num laboratório só, e **respeita o jogo que você está jogando**: num time de FireRed, só entra quem existe em FireRed, com os golpes e a tabela de tipos daquela época.

Dá pra testar o time contra cada líder de ginásio, achar os pontos fracos, gerar builds prontas (calculadas pelo app, tiradas da Smogon ou ajustadas por IA) e mandar o resultado pros amigos como link, imagem ou texto do Showdown.

---

## Protocolo: do zero ao time pronto

<table>
  <tr>
    <td width="58%"><img src="./.github/readme/01-inicio.webp" alt="Tela inicial com os jogos" width="100%" /></td>
    <td valign="middle">
      <sub><code>PASSO 01</code></sub>
      <h3>Escolha o jogo</h3>
      Do Red/Blue ao Legends: Z-A, filtrando por geração, ou um time livre. O jogo define <b>quem pode entrar</b>, os <b>golpes</b> de cada um e as <b>regras da época</b> (sem Fada antes da 6ª geração, sem habilidade antes da 3ª, Tera só em Scarlet/Violet).<br /><br />
      ROM hacks (Radical Red, Unbound e Quetzal) também entram, num modo que só avisa em vez de bloquear.
    </td>
  </tr>
  <tr>
    <td valign="middle">
      <sub><code>PASSO 02</code></sub>
      <h3>Junte os seis</h3>
      Busque por nome ou número e monte o time. Dá pra guardar <b>vários times</b> com nome, duplicar, sortear um monotype ou <b>importar do Showdown</b> colando o texto.<br /><br />
      Toda semana tem um <b>desafio</b> com uma regra nova, como "só tipo Inseto".
    </td>
    <td width="58%"><img src="./.github/readme/02-time.webp" alt="Aba Time com seis Pokémon" width="100%" /></td>
  </tr>
  <tr>
    <td width="58%"><img src="./.github/readme/03-editor.webp" alt="Editor do Charizard com build competitiva" width="100%" /></td>
    <td valign="middle">
      <sub><code>PASSO 03</code></sub>
      <h3>Configure cada membro</h3>
      Habilidade, item, natureza (com o que sobe e desce), Tera, golpes e, no modo avançado, EVs e IVs com os status finais.<br /><br />
      Ou deixe o laboratório decidir: <b>build casual</b> (o app mede o dano real de cada golpe contra os líderes do jogo), <b>build competitiva</b> (um set real da Smogon) ou <b>Pedir à IA</b>, em português: "deixa ele mais rápido", "quero aguentar a Elite 4".
    </td>
  </tr>
  <tr>
    <td valign="middle">
      <sub><code>PASSO 04</code></sub>
      <h3>Teste contra os chefes</h3>
      Cada líder de ginásio e cada membro da Elite 4 do jogo, com o Level Cap. O app mostra quem do seu time tem <b>vantagem</b> e quem está <b>em risco</b>, e marca a luta como tranquila, atenção ou perigo.
    </td>
    <td width="58%"><img src="./.github/readme/04-lideres.webp" alt="Ginásios e Liga Pokémon" width="100%" /></td>
  </tr>
  <tr>
    <td width="58%"><img src="./.github/readme/05-fraquezas.webp" alt="Tabela de fraquezas do time" width="100%" /></td>
    <td valign="middle">
      <sub><code>PASSO 05</code></sub>
      <h3>Ache os pontos fracos</h3>
      A tabela cruza cada tipo de ataque com cada membro. Vermelho é fraqueza, verde é resistência e preto é imunidade. Um botão mostra a defesa <b>depois do Tera</b>.<br /><br />
      Junto vêm a <b>cobertura</b> dos golpes, uma <b>sugestão</b> de tipo pro próximo membro, a <b>calculadora de dano</b> (com OHKO e 2HKO) e a escada de <b>velocidade</b> contra os Pokémon mais rápidos do competitivo.
    </td>
  </tr>
  <tr>
    <td valign="middle">
      <sub><code>PASSO 06</code></sub>
      <h3>Publique o resultado</h3>
      Três jeitos de mostrar o time: <b>link</b> (quem abre ganha uma cópia), <b>texto do Showdown</b> e um <b>card de imagem</b> de 1200×675 pra baixar ou colar no Discord.<br /><br />
      Com conta, o time pode ir pra <b>Vitrine</b>, onde outros treinadores curtem e usam.
    </td>
    <td width="58%"><img src="./.github/readme/11-card.webp" alt="Card de imagem do time" width="100%" /></td>
  </tr>
</table>

---

## Mais instrumentos da bancada

<table>
  <tr>
    <td width="50%" valign="top">
      <b>Comparar</b><br />
      De dois a quatro Pokémon lado a lado: status base com o maior destacado, total, habilidades (até as ocultas), altura, peso e evolução.<br /><br />
      <img src="./.github/readme/07-comparar.webp" alt="Aba Comparar" width="100%" />
    </td>
    <td width="50%" valign="top">
      <b>Resumo de cada Pokémon</b><br />
      Formas (Mega, Gigantamax, regionais), arte shiny, grito, descrição da Pokédex, fraquezas, evolução e golpes por nível, TM, ovo e tutor.<br /><br />
      <img src="./.github/readme/08-resumo.webp" alt="Resumo do Charizard" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>Pokédex</b><br />
      Os 1.025 Pokémon com filtro por região e por até dois tipos juntos. O <b>+</b> manda direto pro time aberto, e os filtros ficam no link.<br /><br />
      <img src="./.github/readme/09-pokedex.webp" alt="Aba Pokédex" width="100%" />
    </td>
    <td width="50%" valign="top">
      <b>Vitrine</b><br />
      Times públicos da comunidade, em alta, mais curtidos ou recentes, com perfil público pra cada treinador e o desafio da semana.<br /><br />
      <img src="./.github/readme/10-vitrine.webp" alt="Vitrine da comunidade" width="100%" />
    </td>
  </tr>
</table>

### No bolso

O Dex Lab é um **PWA**: no celular, "Adicionar à tela inicial"; no computador, o ícone de instalar na barra de endereço. Abre como app, e o que você já viu (Pokémon, golpes, imagens) continua funcionando **sem internet**.

<p align="center"><img src="./.github/readme/12-celular.webp" alt="Dex Lab no celular" width="88%" /></p>

---

## Ficha técnica

| Experimento | Como funciona |
|---|---|
| **Regras por jogo** | Pokédex de cada jogo (com DLCs) e as formas que existem nele, tipos antigos de cada Pokémon (Gardevoir só Psíquica antes da 6ª), tabela de tipos da geração e só os campos que existiam na época. |
| **Build casual** | Mede o dano real de cada golpe que o Pokémon já pode ter no nível atual (poder, precisão, STAB, recuo, recarga, PP), sem golpes de ovo, e escolhe a combinação que mais bate nos líderes. Tipos que o time não cobre pesam mais. |
| **Build competitiva** | Set real da [Smogon](https://www.smogon.com/dex/) da geração do jogo (do OU ao Little Cup), via projeto [pkmn](https://github.com/pkmn/smogon). Golpe que o Pokémon não aprende naquele jogo é trocado pelo melhor ataque calculado. |
| **Pedir à IA** | Modelo aberto gpt-oss-120b no plano gratuito do [Groq](https://groq.com/), com saída estruturada. Ela só fala da build daquele Pokémon, e o servidor confere a resposta antes de aplicar (golpe fora da lista, EVs acima de 510, campos de outra geração). Dá pra desfazer. |
| **Calculadora de dano** | Fórmula oficial com nível, natureza, EVs, IVs, STAB (com Tera), efetividade e itens (Life Orb, Choice Band/Specs, Expert Belt). Ficam de fora habilidades, clima, campo e críticos. |
| **Times e Showdown** | Vários times no navegador, importação e exportação no formato do Showdown, link compartilhável e card de imagem em PNG. |
| **Conta (opcional)** | Login com Google sincroniza os times entre aparelhos: se o mesmo time mudou nos dois lugares, vale o mais recente. Sem login, tudo fica só no navegador. |
| **Tema e app** | Claro, escuro ou do sistema. PWA instalável que funciona offline com o que já foi carregado. |

---

## Reagentes

```text
dex-lab/
├── src/
│   ├── components/      # telas e peças: time, editor de membro, líderes, calculadora, vitrine…
│   ├── lib/             # regras: jogos, tabela de tipos, dano, builds, Showdown, sincronização
│   ├── App.tsx          # abas e navegação
│   └── index.css        # tema (Tailwind v4)
├── api/                 # funções da Vercel: IA de builds, times na nuvem, vitrine, perfis, imagem de compartilhamento
├── public/              # logo, ícones do app (gerados de favicon.svg) e selos
├── pwa-assets.config.ts # gera os ícones do PWA
└── vercel.json          # rotas de perfil público (/u/nome) e admin
```

Dados da [PokéAPI](https://pokeapi.co), sets da [Smogon](https://www.smogon.com/) e dados de golpes do Pokémon Showdown, guardados no navegador para uso offline.

---

## Rodar no seu laboratório

**1. Pré-requisitos:** Node.js 20 ou mais novo, com npm.

**2. Clonar e instalar**

```bash
git clone https://github.com/Ryannzadas/dex-lab.git
cd dex-lab
npm install
```

**3. Subir o site**

```bash
npm run dev       # http://localhost:5173
```

O montador, a análise, as builds calculadas e a Pokédex funcionam só com isso. Conta, Vitrine e IA precisam das funções da Vercel e das variáveis abaixo.

**4. Conferir antes de publicar**

```bash
npm run lint
npm run build
```

<details>
<summary><b>Variáveis da conta e da nuvem</b> (Firebase + Upstash)</summary>
<br />

| Variável | Para quê |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Configuração pública do app Web no Firebase, com o domínio do site nos domínios autorizados. |
| `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`) | Banco Upstash Redis, criado pela integração da Vercel Marketplace. |

O servidor confere o token do Firebase com as chaves públicas do Google, sem chave secreta. Só os times ficam guardados, ligados ao id da conta, e "Apagar meus dados da nuvem" remove tudo.

</details>

<details>
<summary><b>Variáveis do assistente de IA</b> (Groq)</summary>
<br />

| Variável | Para quê |
|---|---|
| `GROQ_API_KEY` | Chave do [console do Groq](https://console.groq.com) (plano gratuito). Sem ela, o painel avisa que o assistente não está configurado. |
| `IA_LIMITE_POR_PESSOA` | Perguntas por pessoa por dia (padrão 10). |
| `IA_LIMITE_DIARIO` | Perguntas por dia no total (padrão 500). |
| `IA_MODELO` | Opcional: outro modelo do Groq com saída estruturada estrita (padrão `openai/gpt-oss-120b`). |

Com o Redis configurado, os limites são contados nele, exatos entre todas as instâncias.

</details>

---

## Referências de design

- [react-spring.dev](https://www.react-spring.dev/): as manchas de cor no fundo, que mudam conforme os tipos do time, e a barra de ícones do menu. As animações de mola também vêm do React Spring.
- [awwwards.com](https://www.awwwards.com/) e [horizonx.so](https://horizonx.so/): a grade de cards grandes com legenda e contadores em caixinha, e o último time num arco em perspectiva.
- [gsap.com](https://gsap.com/): o título com palavras em cascata, os textos entre chaves `{ }` e os botões em pílula com seta.
- Logo e ícone criados no [Google Flow](https://labs.google/flow) e redesenhados em vetor.

---

<div align="center">

<a href="https://hydra-labs-studio.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/hydra-labs-selo-escuro.svg" />
    <img src="./public/hydra-labs-selo-claro.svg" alt="Desenvolvido por Hydra Labs" height="28" />
  </picture>
</a>

<sub>Projeto de fã, sem fins lucrativos. Pokémon e seus personagens são marcas da Nintendo, Game Freak e Creatures; este projeto não tem afiliação com eles.</sub>

</div>
