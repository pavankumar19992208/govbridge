# ──────────────────────────────────────────────────────────────────────────────
# GovBridge Frontend — Multi-stage Production Dockerfile
#
# Stage 1 (builder): Node 20 Alpine — install deps & build Vite/React bundle
# Stage 2 (runtime): Nginx Alpine   — serve static assets
#
# Google Cloud Run deployment target: us-central1
# ──────────────────────────────────────────────────────────────────────────────

# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy manifests first for optimal layer caching
COPY package*.json ./

# npm ci: clean, reproducible install (faster than npm install in CI/CD)
RUN npm ci --legacy-peer-deps

COPY . .

# Inject production API URL at build time
RUN echo "VITE_API_URL=https://govbridge-api-92069572290.us-central1.run.app" > .env.production

# Build the optimised Vite bundle (tree-shaken, code-split, minified)
RUN npm run build

# ── Stage 2: Serve with Nginx ─────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# Copy built assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom Nginx config (SPA routing + caching headers)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Remove default nginx config to avoid port conflicts
RUN rm -f /etc/nginx/conf.d/default.conf.bak

EXPOSE 80

# Health check for Cloud Run readiness probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -qO- http://localhost:80/ | head -1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
