# Build stage
FROM node:24-alpine AS builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm run build

# Run stage
FROM node:24-alpine AS runner
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml* ./ 

RUN pnpm install --prod --frozen-lockfile --ignore-scripts

# ENV NODE_OPTIONS="--max-old-space-size=32"
# RUN mkdir -p /app/data

USER node

EXPOSE 5678

CMD ["node", "build"]