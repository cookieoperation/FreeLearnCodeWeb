#!/usr/bin/env bash
set -euo pipefail

node --check app.js
python -m py_compile scripts/validate.py
python scripts/validate.py

echo "All checks passed."
