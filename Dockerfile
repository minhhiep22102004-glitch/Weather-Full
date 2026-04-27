# Stage 1: Build Frontend
FROM node:18-alpine AS build-stage
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: Chạy Server
FROM node:18-alpine
WORKDIR /app
COPY server/package*.json ./server/
RUN cd server && npm install
COPY server/ ./server/

# Copy thư mục dist vừa build xong từ Stage 1 sang
COPY --from=build-stage /app/client/dist ./client/dist

WORKDIR /app/server
EXPOSE 5002
CMD ["node", "index.js"]