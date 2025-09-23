# Backend Setup Guide

## Prerequisites

- [Java 17+](https://adoptopenjdk.net/)
- [Maven](https://maven.apache.org/) or [Gradle](https://gradle.org/)
- [PostgreSQL](https://www.postgresql.org/) (local setup)

## Installation

```bash
git clone https://github.com/your-username/jwt-auth-starter-kit.git
cd jwt-auth-starter-kit/backend
```

## Environment Variables

Create an `.env` or configure `application.properties` in the `backend/src/main/resources` directory:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/your_db_name
spring.datasource.username=your_db_user
spring.datasource.password=your_db_password
jwt.secret=your_jwt_secret
server.port=5000
```

## Running the Server

```bash
./mvnw spring-boot:run
```

or

```bash
./gradlew bootRun
```

The backend will start on `http://localhost:8081`.

## API Endpoints

- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/protected` — Access protected route (JWT required)

## Testing

```bash
./mvnw test
```

or

```bash
./gradlew test
```

## License

MIT
