# Use Node.js 24 slim as base image
FROM node:24-slim

# Set working directory
WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm

# Copy package.json and pnpm-lock.yaml first for better layer caching
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy the rest of the application code
COPY . .

# Expose port 3000
EXPOSE 3000

# Set the entrypoint to pnpm start
ENTRYPOINT ["pnpm", "start"]