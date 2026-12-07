# =============================================================================
# VetClinic — Multi-stage Dockerfile
# Builds Angular frontend + NestJS backend into a single production image
# =============================================================================

# ---------------------------------------------------------------------------
# Stage 1: Install dependencies
# ---------------------------------------------------------------------------
FROM node:24-alpine AS deps

WORKDIR /app

# Copy only the files needed for npm install (maximises layer cache)
COPY package.json package-lock.json ./

ENV CYPRESS_INSTALL_BINARY=0
RUN npm ci --legacy-peer-deps --no-audit --no-fund

# ---------------------------------------------------------------------------
# Stage 2: Build API + Web
# ---------------------------------------------------------------------------
FROM node:27.0.0-alpha.0.2.0-alpine3.24 AS build



WORKDIR /app

# Bring in installed node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy everything else (respects .dockerignore)
COPY . .

# Generate Prisma client for linux-musl (Alpine)
RUN npx prisma generate

# Build both apps using Nx
RUN npx nx build api --configuration=production
RUN npx nx build vet-clinic --configuration=production

# ---------------------------------------------------------------------------
# Stage 3: Production runtime
# ---------------------------------------------------------------------------
FROM node:27.0.0-alpha.0.2.0-alpine3.24 AS production

WORKDIR /app

# Install only what we need at runtime
# - openssl: required by Prisma for TLS connections
RUN apk add --no-cache openssl

# Copy package metadata
COPY package.json package-lock.json ./

# Install production dependencies (includes Prisma CLI & ts-node)
RUN npm ci --omit=dev --legacy-peer-deps --no-audit --no-fund

# Copy the built API (NestJS)
COPY --from=build /app/dist/api ./

# Restore root package.json (dist/api contains a generated package.json without prisma.seed)
COPY package.json package-lock.json ./

# Copy the built Web (Angular) to a known path the API can serve
COPY --from=build /app/dist/apps/web/browser ./public

# Copy Prisma schema + migrations and generate Prisma Client for runtime
COPY --from=build /app/prisma ./prisma
RUN npx prisma generate

# Copy entrypoint
COPY docker/entrypoint.sh /app/entrypoint.sh
RUN sed -i 's/\r$//' /app/entrypoint.sh && chmod +x /app/entrypoint.sh

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

ENTRYPOINT ["/app/entrypoint.sh"]
