# Multi-stage build for Order Service

# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY packages/common ./packages/common
COPY services/order-service ./services/order-service

# Install dependencies
RUN npm install

# Build common package
WORKDIR /app/packages/common
RUN npm run build

# Build order service
WORKDIR /app/services/order-service
RUN npm run build

# Stage 2: Production
FROM node:18-alpine

WORKDIR /app

# Install wget for healthcheck
RUN apk add --no-cache wget

# Copy package files
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages/common/package.json ./packages/common/
COPY --from=builder /app/services/order-service/package.json ./services/order-service/

# Install production dependencies only
RUN npm install --production --workspaces

# Copy built files
COPY --from=builder /app/packages/common/dist ./packages/common/dist
COPY --from=builder /app/services/order-service/dist ./services/order-service/dist

WORKDIR /app/services/order-service

EXPOSE 3001

CMD ["node", "dist/index.js"]
