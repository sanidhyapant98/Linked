FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Prisma config reads DATABASE_URL during generation; this is only a build-time placeholder.
ENV DATABASE_URL=postgresql://postgres:postgres@localhost:5432/linked
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package*.json ./
COPY --from=build /app/dist ./dist

EXPOSE 4000
CMD ["npm", "start"]
