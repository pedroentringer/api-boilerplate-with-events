# Step 1: Build
FROM node:20.15.1 AS build

# Instale o yarn globalmente
RUN corepack enable

WORKDIR /app

COPY package.json yarn.lock ./
COPY patches ./patches

RUN yarn install

COPY . .

RUN yarn prisma generate

ARG SENTRY_AUTH_TOKEN
ENV SENTRY_AUTH_TOKEN=$SENTRY_AUTH_TOKEN

RUN yarn build

# Step 2: Final
FROM node:20.15.1 AS final

RUN corepack enable

WORKDIR /app

COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

# Install Chromium
# RUN apk add --no-cache chromium
RUN apt-get update && apt-get install -y chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD true
ENV CHROMIUM_PATH /usr/bin/chromium

EXPOSE 3000

# Comando para iniciar a aplicação
CMD ["yarn", "start"]

