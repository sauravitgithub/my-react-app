# Build stage for React App
FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies and build React app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage for FastAPI
FROM python:3.11-slim
WORKDIR /app

# Install backend dependencies
COPY src/Backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source code
COPY src/Backend/ .

# Copy built React app from the build stage into the static directory
COPY --from=build /app/dist /app/static

EXPOSE 8000

# Run uvicorn on the PORT environment variable if present, else 8000
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
