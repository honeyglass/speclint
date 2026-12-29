#!/bin/bash
name="$1"
[ -s "docs/$name.md" ] && exit 0
curl -sS -f -o "docs/$name.md" "https://raw.githubusercontent.com/sindresorhus/eslint-plugin-unicorn/v81.0.2/docs/rules/$name.md" || echo "MISSING $name"
