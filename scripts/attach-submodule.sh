#!/usr/bin/env bash
# Attach this research repo to the AgentOS home repo as a git submodule.
#
# Usage (run from the AgentOS home repo root):
#   ./research/scripts/attach-submodule.sh [remote-url]
#
# Default remote-url assumes the repo has been pushed to:
#   https://github.com/yhyu13/agentos-research.git
#
# The script is idempotent: it refuses to run if .gitmodules already
# declares the `research` path.

set -euo pipefail

REMOTE_URL="${1:-https://github.com/yhyu13/agentos-research.git}"
MOUNT_PATH="research"

if [ ! -d .git ]; then
  echo "error: run this from the AgentOS home repo root (no .git here)" >&2
  exit 1
fi

if [ -f .gitmodules ] && grep -q "path = ${MOUNT_PATH}" .gitmodules; then
  echo "already attached: ${MOUNT_PATH} is declared in .gitmodules"
  exit 0
fi

if [ -d "${MOUNT_PATH}/.git" ] && [ -n "$(git -C "${MOUNT_PATH}" log --oneline -1 2>/dev/null)" ]; then
  echo "note: ${MOUNT_PATH}/ already contains an independent git repo; adopting it as a submodule"
fi

git submodule add "${REMOTE_URL}" "${MOUNT_PATH}"
git submodule absorbgitdirs "${MOUNT_PATH}" 2>/dev/null || true
git add .gitmodules "${MOUNT_PATH}"
git commit -m "chore(research): add research repo as submodule at ${MOUNT_PATH}"

cat <<EOF

Attached. Verify with:
  git submodule status
  cat .gitmodules

Cloners must run:
  git clone --recurse-submodules <agentos-url>
  # or, in an existing clone:
  git submodule update --init --recursive
EOF
