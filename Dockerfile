# The tests run in the build: an image that fails them never exists.
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm test && npm prune --omit=dev

# Node runs the TypeScript of the server as it is. Only the client is built.
FROM node:26-alpine
WORKDIR /app
# What Alpine fixed since the base was built. Nothing here installs packages, so the installers of the base leave too.
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules /opt/yarn-*
ENV NODE_ENV=production
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY --from=build /app/package.json /app/project.json ./
COPY server server
USER 1000:1000
EXPOSE 8080
CMD ["node", "server/index.ts"]
