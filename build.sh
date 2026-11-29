#!/usr/bin/env bash
set -euo pipefail

HUGO_VERSION="0.160.1"
BIN_DIR="./.hugo_bin"
HUGO_BIN="${BIN_DIR}/hugo"

echo "==> Checking Hugo Extended v${HUGO_VERSION}..."

if [ ! -x "${HUGO_BIN}" ] || ! "${HUGO_BIN}" version | grep -q "v${HUGO_VERSION}"; then
  echo "==> Downloading Hugo Extended v${HUGO_VERSION} for Linux amd64..."
  mkdir -p "${BIN_DIR}"
  TARBALL="hugo_extended_${HUGO_VERSION}_linux-amd64.tar.gz"
  URL="https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/${TARBALL}"
  curl -sSL "${URL}" -o "/tmp/${TARBALL}"
  tar -xzf "/tmp/${TARBALL}" -C "${BIN_DIR}" hugo
  rm -f "/tmp/${TARBALL}"
  chmod +x "${HUGO_BIN}"
fi

echo "==> Running build with $("${HUGO_BIN}" version)"
"${HUGO_BIN}" --gc --minify
echo "==> Build complete: ./public/"
