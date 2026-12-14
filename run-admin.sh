#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [ -x "./admin-app/target/release/admin-app" ]; then
    exec ./admin-app/target/release/admin-app
elif [ -x "./admin-app-bin" ]; then
    exec ./admin-app-bin
else
    echo "Binary admin-app belum ditemukan. Jalankan: cd admin-app && cargo build --release"
    exit 1
fi