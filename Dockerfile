ARG NODE_IMAGE=node:24-alpine
FROM ${NODE_IMAGE} AS base
WORKDIR /app
RUN apk add --no-cache openssl

FROM base AS manifests
COPY package*.json .npmrc ./

FROM manifests AS dependencies
RUN --mount=type=cache,target=/root/.npm ADBLOCK=1 npm ci --no-audit --no-progress

FROM dependencies AS build
COPY index.html vite.config.ts tsconfig.json ./
COPY src ./src
COPY prisma ./prisma
RUN npm run build

FROM manifests AS production-deps
# The API uses the generated client. Excluding dev dependencies from the manifest
# also keeps npm from resolving the client's optional peer on the Prisma CLI.
RUN --mount=type=cache,target=/root/.npm npm pkg delete devDependencies scripts.prepare \
    && npm ci --omit=dev --no-audit --no-progress

FROM manifests AS migration-deps
# Install only the migration CLI using the same version and lockfile as the build.
RUN --mount=type=cache,target=/root/.npm cli_version=$(node -p 'require("./package.json").devDependencies.prisma') \
    && npm pkg delete dependencies devDependencies scripts \
    && npm pkg set "dependencies.prisma=$cli_version" \
    && npm ci --omit=dev --no-audit --no-progress

FROM base AS migrate
COPY --from=migration-deps /app/node_modules ./node_modules
COPY prisma/schema ./prisma/schema
USER node
CMD ["node_modules/.bin/prisma", "migrate", "deploy", "--schema", "prisma/schema"]

FROM base AS runtime
ENV NODE_ENV=production
RUN apk add --no-cache gettext \
    && addgroup -S app && adduser -S app -G app \
    && mkdir -p /app/storage && touch /app/storage/.keep && chown -R app:app /app
COPY --chown=app:app --from=build /app/dist/app ./
COPY --chown=app:app --from=production-deps /app/node_modules ./node_modules
COPY --chown=app:app --from=build /app/dist/web ./public
COPY --chown=app:app package.json ./
USER app
CMD ["node", "app/index.js"]
