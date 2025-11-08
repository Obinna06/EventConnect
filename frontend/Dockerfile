# frontend/Dockerfile

# 1. Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Pass env variable at build time
ARG VITE_API_URL
RUN echo "VITE_API_URL=$VITE_API_URL" # optional debug
RUN npm run build

# 2. Serve stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
