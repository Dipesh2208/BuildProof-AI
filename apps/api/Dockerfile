FROM node:24-alpine3.23 AS workspace
WORKDIR /workspace
RUN npm install --global pnpm@11.16.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/

FROM workspace AS build
RUN pnpm install --frozen-lockfile
COPY apps/api/tsconfig.json apps/api/
COPY apps/api/src apps/api/src
RUN pnpm build
# The standalone Nest application does not use these optional integrations.
RUN pnpm --dir apps/api exec esbuild dist/main.js \
    --bundle --platform=node --format=esm --target=node24 --minify --keep-names \
    --banner:js='import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' \
    --external:class-validator --external:class-transformer \
    --external:@nestjs/microservices --external:@nestjs/websockets --external:@nestjs/platform-express \
    --outfile=dist/server.mjs
RUN find node_modules/.pnpm -type f \( -iname 'license*' -o -iname 'copying*' -o -iname 'notice*' \) \
    | tar -czf /workspace/dependency-notices.tar.gz -T -

FROM alpine:3.23
RUN apk add --no-cache 'nodejs~24' \
    && addgroup -g 1000 node \
    && adduser -D -u 1000 -G node node
ENV NODE_ENV=production
WORKDIR /workspace
COPY --from=build /workspace/apps/api/dist/server.mjs .
COPY --from=build /workspace/dependency-notices.tar.gz .
USER node
CMD ["node", "server.mjs"]
