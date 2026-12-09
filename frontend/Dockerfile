# ---------- Stage 1: build the static bundle ----------
FROM node:20-alpine AS build

WORKDIR /app

# Install deps first so this layer is cached until package files change
COPY package.json package-lock.json ./
RUN npm ci

# Vite inlines VITE_* variables at build time, so they must be build args
ARG VITE_API_URL=http://localhost:4000/api
ENV VITE_API_URL=$VITE_API_URL

COPY . .
# runs "tsc && vite build" -> output in /app/dist
RUN npm run build

# ---------- Stage 2: serve with nginx ----------
FROM nginx:1.27-alpine AS runtime

# Replace the default site config with our SPA-aware one
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy only the compiled output from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]