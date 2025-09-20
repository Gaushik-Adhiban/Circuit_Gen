FROM python:3.9-slim

# Install Node.js
RUN apt-get update && apt-get install -y \
    curl \
    build-essential \
    && curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy Python requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the entire project
COPY . .

# Install Node.js dependencies for backend
WORKDIR /app/backend
RUN npm install

# Install Node.js dependencies for frontend and build
WORKDIR /app/frontend
RUN npm install
RUN npm run build

# Return to app root
WORKDIR /app

# Expose the port that Gradio will run on
EXPOSE 7860

# Run the Gradio app
CMD ["python", "app.py"]