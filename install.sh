#!/bin/sh
# Instala gdiff en macOS/Linux: crea un symlink en ~/.local/bin (o en el directorio que pases).
# Uso: ./install.sh [directorio-destino]
set -e
REPO="$(cd "$(dirname "$0")" && pwd)"
DEST="${1:-$HOME/.local/bin}"
mkdir -p "$DEST"
ln -sf "$REPO/bin/gdiff" "$DEST/gdiff"
echo "Symlink creado: $DEST/gdiff -> $REPO/bin/gdiff"
case ":$PATH:" in
  *":$DEST:"*) ;;
  *) echo "Ojo: $DEST no está en tu PATH. Agrega esto a tu ~/.bashrc o ~/.zshrc:"
     echo "  export PATH=\"$DEST:\$PATH\"" ;;
esac
command -v node >/dev/null 2>&1 || echo "Ojo: no se encontró Node.js (se necesita Node 18+)."
