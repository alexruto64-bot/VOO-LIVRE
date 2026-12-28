#!/bin/sh
# Abre (ou roda) os testes do Voo Livre pelo código, com o Bun. O que vier depois do nome passa direto (sem nada = abre a janela).
# Devolve 0 = passou, 1 = algum teste falhou, 2 = não rodou. Sem o Bun não roda, e aí a subida fica parada.
PASTA="$(cd "$(dirname "$0")/.." && pwd)" || exit 2

BUN="$(command -v bun 2>/dev/null)"
if [ -z "$BUN" ] && [ -x "$HOME/.bun/bin/bun.exe" ]; then BUN="$HOME/.bun/bin/bun.exe"; fi
if [ -z "$BUN" ] && [ -n "$LOCALAPPDATA" ] && command -v cygpath >/dev/null 2>&1; then
  for candidato in "$(cygpath -u "$LOCALAPPDATA")"/Microsoft/WinGet/Packages/Oven-sh.Bun*/bun-windows-x64/bun.exe; do
    if [ -x "$candidato" ]; then BUN="$candidato"; break; fi
  done
fi
if [ -z "$BUN" ]; then
  echo "Não deu para rodar os testes: o Bun não foi achado neste computador (https://bun.sh)." >&2
  exit 2
fi
"$BUN" "$PASTA/programa/programa.js" "$@"
