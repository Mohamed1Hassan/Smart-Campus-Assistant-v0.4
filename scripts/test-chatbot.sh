#!/usr/bin/env bash
set -euo pipefail

echo "Testing predefined response..."
echo "Input: hello -> Expect greeting"

echo "Testing KB match..."
echo "Input: when is my next class? -> Expect next class reply"

echo "Testing OpenAI fallback (requires OPENAI_API_KEY)..."
if [ -z "${OPENAI_API_KEY:-}" ]; then
  echo "SKIP: No OPENAI_API_KEY set"
else
  echo "Try asking something novel in the UI."
fi

echo "Check persistence: reload the app and confirm messages remain."


