# Step 1: Build Angular app
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build --configuration=production

# Step 2: Serve app with Nginx
FROM nginx:alpine

# Copy built Angular app
COPY --from=builder /app/dist/fuse /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["node", "--max_old_space_size=2048", "node_modules/@angular/cli/bin/ng", "serve", "--host", "0.0.0.0"]

