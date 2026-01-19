FROM node:20-alpine

# Install Chromium dependencies and build tools for better-sqlite3
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    python3 \
    make \
    g++

# Tell Puppeteer to skip installing Chrome. We'll be using the installed package.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

WORKDIR /app

# Create data directory for SQLite database
RUN mkdir -p /app/data

COPY package*.json ./
RUN npm install

COPY . .

# Volume for persistent database storage
VOLUME /app/data

EXPOSE 3001

CMD ["npm", "start"]
