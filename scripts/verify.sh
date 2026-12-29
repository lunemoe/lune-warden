#!/usr/bin/env bash
set -euo pipefail
for suite in vault-compatibility config-compatibility two-factor-recovery notifications-security webauthn-connectors folder-tree web-crypto transport; do
  npm run "test:$suite"
done
npm run i18n:validate
tsc -p tsconfig.json --noEmit
tsc -p webapp/tsconfig.json --noEmit
wrangler deploy --dry-run --outdir .wrangler/verify
