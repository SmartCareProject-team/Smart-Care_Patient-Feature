# SmartCare backend

Spring Boot REST API for the SmartCare patient module.

## Run

The easiest way is Docker Compose from the project root (`docker compose up --build`).

Without Docker, you need Java 17 and a PostgreSQL database loaded with `database/schema.sql` and `database/seed.sql`:

```bash
./mvnw spring-boot:run
```

Settings are in `src/main/resources/application.properties`. Docker Compose overrides the database URL, password, JWT secret and port with environment variables.

## Stack

Java 17, Spring Boot, Spring Security (JWT + BCrypt), Spring Data JPA, JdbcTemplate, OpenPDF, PostgreSQL.

## API

All endpoints start with `/api`. Every endpoint except register and login needs the header `Authorization: Bearer <token>`.

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/auth/register` | Create a patient account |
| POST | `/auth/login` | Returns `{ token, role, userId, patientId }` |
| GET / PUT | `/patients/me` | Read or update the patient profile |
| GET | `/specialties` | List specialties |
| GET | `/doctors?specialtyId=` | List doctors of a specialty |
| GET / POST | `/patients/me/appointments` | List or book appointments |
| PUT | `/patients/me/appointments/{id}` | Edit (only if PENDING, else 409) |
| PATCH | `/patients/me/appointments/{id}/cancel` | Cancel (only if PENDING, else 409) |
| GET | `/patients/me/medical-record` | Profile + consultation history |
| GET | `/patients/me/prescriptions` | Prescriptions with their medications |
| GET | `/patients/me/prescriptions/{id}/pdf` | Prescription as a PDF |
| GET | `/consultations/{appointmentId}/room` | Video link (ONLINE + CONFIRMED + owner) |
| GET / POST | `/consultations/{appointmentId}/messages` | Consultation chat |
| PATCH | `/doctor/appointments/{id}/status` | Doctor: confirm, refuse or complete |
| GET | `/doctor/appointments/{id}/room` | Doctor: video link |

Errors always use the same format:

```json
{ "status": 409, "error": "Conflict", "message": "Appointment is not PENDING" }
```

## Structure

One package per feature under `com.smartcare`: `auth`, `patient`, `appointment`, `doctor`, `consultation`, `medicalrecord`, `prescription`, and `config` (security, CORS, error handling).
