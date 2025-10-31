# Multi-stage build for Notification Service

FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY packages/common ./packages/common
COPY services/notification-service ./services/notification-service
RUN npm install
WORKDIR /app/packages/common
RUN npm run build
WORKDIR /app/services/notification-service
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache wget
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages/common/package.json ./packages/common/
COPY --from=builder /app/services/notification-service/package.json ./services/notification-service/
RUN npm install --production --workspaces
COPY --from=builder /app/packages/common/dist ./packages/common/dist
COPY --from=builder /app/services/notification-service/dist ./services/notification-service/dist
WORKDIR /app/services/notification-service
EXPOSE 3004
CMD ["node", "dist/index.js"]
