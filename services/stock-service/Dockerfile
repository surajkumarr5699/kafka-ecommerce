# Multi-stage build for Stock Service

FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY packages/common ./packages/common
COPY services/stock-service ./services/stock-service
RUN npm install
WORKDIR /app/packages/common
RUN npm run build
WORKDIR /app/services/stock-service
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache wget
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages/common/package.json ./packages/common/
COPY --from=builder /app/services/stock-service/package.json ./services/stock-service/
RUN npm install --production --workspaces
COPY --from=builder /app/packages/common/dist ./packages/common/dist
COPY --from=builder /app/services/stock-service/dist ./services/stock-service/dist
WORKDIR /app/services/stock-service
EXPOSE 3003
CMD ["node", "dist/index.js"]
