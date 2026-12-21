# 阶段1：安装全部依赖 + 编译
FROM node:24-alpine AS builder
WORKDIR /srv/mcp

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# 阶段2：只装生产依赖
FROM node:24-alpine AS deps
WORKDIR /srv/mcp

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# 阶段3：最终镜像
FROM node:24-alpine AS production-stage
WORKDIR /srv/mcp

COPY --from=deps /srv/mcp/node_modules ./node_modules
COPY --from=builder /srv/mcp/dist ./dist

ENV LANG=en_US.UTF-8 \
    NODE_ENV=production \
    DECKFLOW_HTTP_PORT=6092

EXPOSE 6092
CMD ["node", "/srv/mcp/dist/entry/http.js"]
