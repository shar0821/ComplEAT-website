FROM node:20-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends sqlite3 && rm -rf /var/lib/apt/lists/*
COPY frontend ./frontend
COPY backend ./backend
RUN npm --prefix frontend install --include=dev && npm --prefix frontend run build && npm --prefix frontend prune --omit=dev && npm --prefix backend install --omit=dev
ENV NODE_ENV=production
CMD ["npm", "--prefix", "backend", "start"]
