FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY lib ./lib
COPY app.js index.html styles.css uji-coba-qc-packing.html server.mjs ./
USER node
EXPOSE 3001
CMD ["node", "server.mjs"]
