# SmartCare database

PostgreSQL schema and test data.

- `schema.sql` creates the tables, foreign keys, CHECK constraints and indexes.
- `seed.sql` adds test accounts, one doctor per specialty, one appointment in each status, a finished consultation and a prescription.

Docker Compose loads both files automatically the first time the database starts. To reload them:

```bash
docker compose down -v
docker compose up --build
```

## Tables

| Table | Content |
|---|---|
| `users` | login accounts (email, BCrypt password, role PATIENT / DOCTOR / ADMIN) |
| `patients` | patient profiles |
| `doctors`, `specialties` | doctors and their specialty |
| `appointments` | status PENDING / CONFIRMED / CANCELLED / DONE, type IN_PERSON / ONLINE |
| `consultations` | one per appointment: video room, diagnosis, notes, requested tests |
| `prescriptions`, `prescription_items` | one prescription per consultation, one row per medication |
| `chat_messages` | messages exchanged during a consultation |

The medical record is not a table: the API builds it from the patient profile and their finished consultations.

## Test data

- Test patient: **`patient@smartcare.tn`** / **`Patient123!`** (Sara Amri)
- One doctor per specialty, so patients can book: Karim Ben Salah (General medicine), Leila Trabelsi (Cardiology), Nadia Mansour (Dermatology)
