# Use official Python image
FROM python:3.11-slim

# Set work directory
WORKDIR /app

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy project
COPY . .

# Collect static files (configured to use dummy secret key if needed by settings)
RUN python manage.py collectstatic --noinput

# Expose port
EXPOSE 8000

# Default command (can be overridden by docker-compose)
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "project.wsgi:application"]
