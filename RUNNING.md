# Running Guide

## Backend

### Prerequisites

- Java 17+
- PostgreSQL running on localhost:5432
- Maven (included via mvnw wrapper)

---

## macOS/Linux

### Steps

1. **Ensure PostgreSQL is running:**

   ```bash
   # macOS with Homebrew
   brew services start postgresql@14

   # Linux with systemd
   sudo systemctl start postgresql
   ```

2. **Create database (if not exists):**

   ```bash
   createdb bidwave
   ```

3. **Configure environment variables:**

   The backend needs environment variables from `.env` file. Make sure `backend/.env` exists with:

   ```properties
   SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/bidwave
   SPRING_DATASOURCE_USERNAME=your_username
   SPRING_DATASOURCE_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRATION_MS=3600000
   ```

4. **Run the backend:**
   ```bash
   cd backend
   source <(cat .env | sed 's/^/export /') && ./mvnw spring-boot:run
   ```

---

## Windows

### Steps

1. **Ensure PostgreSQL is running:**

   ```cmd
   # Start PostgreSQL service
   net start postgresql-x64-14
   ```

   Or start it from Services (services.msc)

2. **Create database (if not exists):**

   ```cmd
   createdb -U postgres bidwave
   ```

3. **Configure environment variables:**

   Make sure `backend/.env` exists with:

   ```properties
   SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/bidwave
   SPRING_DATASOURCE_USERNAME=postgres
   SPRING_DATASOURCE_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRATION_MS=3600000
   ```

4. **Run the backend:**

   **Option 1: PowerShell**

   ```powershell
   cd backend
   Get-Content .env | ForEach-Object {
       if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
           [Environment]::SetEnvironmentVariable($matches[1], $matches[2], 'Process')
       }
   }
   .\mvnw.cmd spring-boot:run
   ```

   **Option 2: Command Prompt**

   ```cmd
   cd backend

   REM Manually set environment variables
   set SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/bidwave
   set SPRING_DATASOURCE_USERNAME=postgres
   set SPRING_DATASOURCE_PASSWORD=your_password
   set JWT_SECRET=your_jwt_secret
   set JWT_EXPIRATION_MS=3600000

   mvnw.cmd spring-boot:run
   ```

---

The backend will start on **http://localhost:8081**

### API Endpoints

- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive JWT
- Protected endpoints require JWT token in Authorization header
