# Stage 1: Base (Node environment)
FROM node:18-alpine as base
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Stage 2: Development (Vite)
FROM base as dev
# Expose default Vite port
EXPOSE 5173
# Start Vite server with host flag to allow external access
CMD ["npm", "run", "dev", "--", "--host"]

# Stage 3: Build (Compile for Production)
FROM base as build
RUN npm run build

# Stage 4: Production (Nginx)
FROM nginx:alpine as production
# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html
# Expose HTTP port
EXPOSE 80
# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
