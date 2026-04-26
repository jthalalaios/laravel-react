FROM node:20-alpine

WORKDIR /app

COPY react-frontend/package*.json ./
RUN npm install

COPY react-frontend/. .

EXPOSE 5173

CMD ["npm", "run", "dev"]