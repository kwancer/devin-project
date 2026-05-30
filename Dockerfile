# ---------- Stage 1: Build Backend ----------
FROM node:20-alpine AS backend-builder
RUN apk add --no-cache python3 make g++ sqlite-dev
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx tsc

# ---------- Stage 2: Build Frontend ----------
FROM node:20-alpine AS frontend-builder
WORKDIR /dashboard
COPY dashboard/package*.json ./
RUN npm ci
COPY dashboard/ ./
RUN npm run build

# ---------- Stage 3: Runtime ----------
FROM node:20-alpine
RUN apk add --no-cache sqlite-libs
WORKDIR /app

# Copy backend build and deps
COPY --from=backend-builder /app/dist ./dist
COPY --from=backend-builder /app/node_modules ./node_modules
COPY --from=backend-builder /app/package.json ./

# Copy frontend build into public directory
COPY --from=frontend-builder /dashboard/dist ./dist/public

# Create data directory for SQLite
RUN mkdir -p /app/data

EXPOSE 4242
CMD ["node", "dist/index.js"]
