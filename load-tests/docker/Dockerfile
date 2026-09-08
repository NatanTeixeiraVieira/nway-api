# Load-generator image — isolated from the API's own process (which runs on
# the host via `pnpm loadtest:start`, not in a container) so the generator
# and the target compete less directly for CPU/IO on the same machine.
# Only Artillery scenarios, the concurrency scripts and the WebSocket
# fan-out script run here — the seed script needs the full Nest app context
# and runs on the host instead (see ../../README.md).
FROM node:20-slim

WORKDIR /load-tests

COPY load-tests/package.json ./
RUN npm install

COPY load-tests/concurrency ./concurrency
COPY load-tests/scenarios ./scenarios
COPY load-tests/websocket ./websocket
COPY load-tests/setup ./setup
COPY load-tests/tsconfig.json ./

ENTRYPOINT ["npx"]
