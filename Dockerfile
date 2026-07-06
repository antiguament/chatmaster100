FROM node:22-slim

RUN apt-get update && apt-get install -y \
    wget \
    chromium \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV CHROME_EXECUTABLE_PATH=/usr/bin/chromium

EXPOSE 3050

CMD ["node", "server.js"]