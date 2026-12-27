#!/bin/sh
# Installs gdiff on macOS/Linux: creates a symlink in ~/.local/bin (or in the directory you pass).
# Usage: ./install.sh [target-directory]
set -e
REPO="$(cd "$(dirname "$0")" && pwd)"
DEST="${1:-$HOME/.local/bin}"
mkdir -p "$DEST"
ln -sf "$REPO/bin/gdiff" "$DEST/gdiff"
echo "Symlink created: $DEST/gdiff -> $REPO/bin/gdiff"
case ":$PATH:" in
  *":$DEST:"*) ;;
  *) echo "Note: $DEST is not in your PATH. Add this to your ~/.bashrc or ~/.zshrc:"
     echo "  export PATH=\"$DEST:\$PATH\"" ;;
esac
command -v node >/dev/null 2>&1 || echo "Note: Node.js was not found (Node 18+ is required)."
