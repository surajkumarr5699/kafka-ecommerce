# Multi-stage build for Payment Service

FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY packages/common ./packages/common
COPY services/payment-service ./services/payment-service
RUN npm install
WORKDIR /app/packages/common
RUN npm run build
WORKDIR /app/services/payment-service
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache wget
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages/common/package.json ./packages/common/
COPY --from=builder /app/services/payment-service/package.json ./services/payment-service/
RUN npm install --production --workspaces
COPY --from=builder /app/packages/common/dist ./packages/common/dist
COPY --from=builder /app/services/payment-service/dist ./services/payment-service/dist
WORKDIR /app/services/payment-service
EXPOSE 3002
CMD ["node", "dist/index.js"]
