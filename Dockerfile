# Use official Node.js LTS image
FROM node:20-slim

# Create and change to the app directory
WORKDIR /app

# Copy application dependency manifests to the container image
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy local code to the container image
COPY . .

# Build the React frontend
RUN npm run build

# Expose the port the server listens on
EXPOSE 5000

# Run the web service on container startup
CMD [ "npx", "tsx", "src/server/index.ts" ]
