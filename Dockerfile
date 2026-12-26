FROM node:24-alpine
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run seed && npm run build && npm prune --omit=dev
USER node
EXPOSE 3000
CMD ["npm", "start"]
