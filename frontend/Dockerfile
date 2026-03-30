FROM node:18-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

# During docker compose up, this will build the app and start it
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]
