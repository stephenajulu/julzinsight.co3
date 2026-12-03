#!/usr/bin/env bash
set -euo pipefail

REQUIRED_VER="0.160.0"
DOWNLOAD_VER="0.160.1"
CACHE_DIR="${XDG_CACHE_HOME:-/tmp}/hugo_bin_${DOWNLOAD_VER}"
LOCAL_BIN="./.hugo_bin/hugo"

version_ge() {
  # Returns 0 if $1 >= $2 (numeric major.minor.patch comparison)
  [ "$(printf '%s\n%s\n' "$2" "$1" | sort -V | head -n1)" = "$2" ]
}

extract_semver() {
  sed -nE 's/.*v([0-9]+\.[0-9]+\.[0-9]+).*/\1/p' | head -n1
}

# 1. Regular Render fallback: use system Hugo if Render already provides >= 0.160.0 (extended)
if command -v hugo >/dev/null 2>&1; then
  NATIVE_OUT="$(hugo version || true)"
  NATIVE_VER="$(printf '%s\n' "${NATIVE_OUT}" | extract_semver)"
  if [ -n "${NATIVE_VER}" ] && version_ge "${NATIVE_VER}" "${REQUIRED_VER}" && printf '%s' "${NATIVE_OUT}" | grep -q "extended"; then
    echo "==> Using Render native Hugo (${NATIVE_OUT})"
    hugo --gc --minify
    echo "==> Build complete: ./public/"
    exit 0
  fi
  echo "==> Native Hugo (${NATIVE_VER:-unknown}) is older than ${REQUIRED_VER} or not extended; using Hugo Extended v${DOWNLOAD_VER}."
else
  echo "==> Native Hugo not found; using Hugo Extended v${DOWNLOAD_VER}."
fi

# 2. Custom fallback when Render provides Hugo 0.120.0 (or older)
HUGO_BIN=""
if [ -x "${LOCAL_BIN}" ] && "${LOCAL_BIN}" version | grep -q "v${DOWNLOAD_VER}"; then
  HUGO_BIN="${LOCAL_BIN}"
elif [ -x "${CACHE_DIR}/hugo" ] && "${CACHE_DIR}/hugo" version | grep -q "v${DOWNLOAD_VER}"; then
  HUGO_BIN="${CACHE_DIR}/hugo"
else
  mkdir -p "${CACHE_DIR}" "./.hugo_bin"
  TARBALL="hugo_extended_${DOWNLOAD_VER}_linux-amd64.tar.gz"
  URL="https://github.com/gohugoio/hugo/releases/download/v${DOWNLOAD_VER}/${TARBALL}"
  echo "==> Downloading Hugo Extended v${DOWNLOAD_VER} for Linux amd64..."
  curl -sSL "${URL}" -o "/tmp/${TARBALL}"
  tar -xzf "/tmp/${TARBALL}" -C "${CACHE_DIR}" hugo
  rm -f "/tmp/${TARBALL}"
  chmod +x "${CACHE_DIR}/hugo"
  cp "${CACHE_DIR}/hugo" "${LOCAL_BIN}"
  chmod +x "${LOCAL_BIN}"
  HUGO_BIN="${LOCAL_BIN}"
fi

echo "==> Running build with $("${HUGO_BIN}" version)"
"${HUGO_BIN}" --gc --minify
echo "==> Build complete: ./public/"
