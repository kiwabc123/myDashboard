# Create folders
New-Item -ItemType Directory -Force -Path portalDemo, portalDemo\backend, portalDemo\frontend, portalDemo\init-db

# ========================
# Docker Compose File
# ========================
@"
services:
  sqlserver:
    image: mcr.microsoft.com/mssql/server:2019-latest
    container_name: sqlserver
    environment:
      SA_PASSWORD: "P@ssw0rd@1"
      ACCEPT_EULA: "Y"
    ports:
      - "1433:1433"
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "/opt/mssql-tools/bin/sqlcmd", "-S", "localhost", "-U", "sa", "-P", "P@ssw0rd@1", "-Q", "SELECT 1"]
      interval: 10s
      retries: 5

  init-db:
    image: mcr.microsoft.com/mssql-tools
    depends_on:
      sqlserver:
        condition: service_healthy
    volumes:
      - ./init-db/init.sql:/init.sql
    entrypoint: ["/bin/bash", "-c", "sleep 10; /opt/mssql-tools/bin/sqlcmd -S sqlserver -U sa -P 'P@ssw0rd@1' -i /init.sql"]
    networks:
      - app-network

  backend:
    build: ./backend
    container_name: fastapi
    ports:
      - "8000:8000"
    networks:
      - app-network
    environment:
      DB_SERVER: sqlserver
      DB_DATABASE: mydb
      DB_UID: sa
      DB_PWD: P@ssw0rd@1

networks:
  app-network:
    driver: bridge
"@ | Set-Content -Path portalDemo\docker-compose.yml

# ========================
# Backend files
# ========================

@"
fastapi
uvicorn
pyodbc
"@ | Set-Content -Path portalDemo\backend\requirements.txt

@"
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
"@ | Set-Content -Path portalDemo\backend\Dockerfile

@"
from fastapi import FastAPI
import pyodbc
import os

app = FastAPI()

def get_conn():
    return pyodbc.connect(
        f"DRIVER={{ODBC Driver 17 for SQL Server}};"
        f"SERVER={os.getenv('DB_SERVER')};"
        f"DATABASE={os.getenv('DB_DATABASE')};"
        f"UID={os.getenv('DB_UID')};"
        f"PWD={os.getenv('DB_PWD')}"
    )

@app.get("/datasets")
def get_datasets():
    try:
        conn = get_conn()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM datasets")
        columns = [column[0] for column in cursor.description]
        rows = cursor.fetchall()
        result = [dict(zip(columns, row)) for row in rows]
        cursor.close()
        conn.close()
        return result
    except Exception as e:
        return {"error": str(e)}
"@ | Set-Content -Path portalDemo\backend\main.py

# ========================
# SQL init script
# ========================
@"
CREATE DATABASE mydb;
GO
USE mydb;
GO
CREATE TABLE datasets (
    id INT PRIMARY KEY IDENTITY(1,1),
    name NVARCHAR(100),
    description NVARCHAR(255),
    tags NVARCHAR(255),
    last_updated DATETIME,
    record_count INT,
    owner NVARCHAR(100),
    source_system NVARCHAR(100),
    is_public BIT,
    created_at DATETIME DEFAULT GETDATE()
);
GO
INSERT INTO datasets (name, description, tags, last_updated, record_count, owner, source_system, is_public)
VALUES
('Sales Report', 'Monthly sales report', 'sales,monthly', GETDATE(), 1200, 'Alice', 'SAP', 1),
('User Activity', 'Tracks user login activity', 'users,activity,auth', GETDATE(), 4300, 'Bob', 'AuthService', 0);
GO
"@ | Set-Content -Path portalDemo\init-db\init.sql

Write-Host "✅ Project scaffolded. Next steps:"
Write-Host "1. cd portalDemo"
Write-Host "2. Initialize frontend using Vite:"
Write-Host "   npm create vite@latest frontend -- --template react-ts"
Write-Host "3. Customize vite.config.ts and frontend Dockerfile"
Write-Host "4. Run: docker compose up --build"
