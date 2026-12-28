# As salas do Voo Livre online

O jogo continua no GitHub Pages. Aqui fica só o programa que junta os jogadores: recebe a posição de cada um, repassa aos outros e
soma os pontos. Roda na [Cloudflare](https://developers.cloudflare.com/durable-objects/), no plano grátis.

| Arquivo | O que é |
| --- | --- |
| `salas.js` | A regra das salas: quem entra, quando a partida começa e acaba, os pontos. Os tempos e os limites estão em `REGRAS`, no começo |
| `worker.js` | As salas na Cloudflare: cada sala é um Durable Object, ligado só enquanto há gente |
| `wrangler.jsonc` | Como a Cloudflare monta o servidor |
| `local.js` | O mesmo servidor num computador com Node, para testar sem publicar nada |

## Testar no computador

Nesta pasta, `node local.js 8130 ..` e abrir http://localhost:8130/ em duas janelas. Nada precisa ser instalado: em
`localhost`, o jogo usa o servidor do próprio computador.

## Publicar

No ar desde 27/12/2026, em `voo-livre-salas.ferr-10-0.workers.dev`. Para publicar uma versão nova do servidor:

1. `npm install` (baixa o `wrangler`, o programa da Cloudflare: uns 190 MB).
2. Só na primeira vez: `npx wrangler login --scopes account:read user:read workers:write workers_scripts:write workers_tail:read`. Abre o
   navegador, para o dono da conta autorizar. São só as permissões que este servidor usa.
3. `npx wrangler deploy`. No fim aparece o endereço.
4. Se o endereço mudou: no `index.html` do jogo, pôr o novo em `SERVIDOR_SALAS`, começando com `wss://`. Vazio, o botão **Jogar online**
   não aparece.

Para ver os erros na hora em que acontecem: `npx wrangler tail`.

Publicar uma versão nova do servidor derruba as conexões por um instante; as partidas ficam gravadas e o jogo volta sozinho em
poucos segundos. Só o site do jogo (`SITES`, no `worker.js`) e o próprio computador conseguem usar as salas.

Se a conversa entre o jogo e o servidor mudar, aumente `PROTOCOLO` nos dois (`salas.js` e `index.html`) e publique os dois juntos:
quem estiver com o jogo velho recebe o aviso para atualizar.

## O que o plano grátis aguenta por dia

A conta zera às 21h de Brasília. Se acabar antes, o jogo avisa e só o online para; nada é cobrado.

| Pessoas na sala | Horas de jogo por dia, somando todas as salas |
| --- | --- |
| 2 | 28 h |
| 4 | 15 h |
| 8 | 8,7 h |
| 16 | 5,8 h |

São 100 mil pedidos por dia (20 mensagens dos aparelhos contam como 1 pedido) e 13.000 GB-s (28 h de sala ligada). Por isso, com
mais gente na sala, cada aparelho manda a posição um pouco menos vezes (`ritmoDe`), e quem esquece o jogo aberto sai da sala.
