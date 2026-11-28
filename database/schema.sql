-- Smart Care - schema.sql (source of truth, owner: Dev 3)
-- Aligne sur le PDF v3 (section 6.2) et sur les entites JPA de develop.
-- spring.jpa.hibernate.ddl-auto=validate => tables/colonnes/types doivent correspondre.

-- Anciennes tables (schema v2, noms francais)
DROP TABLE IF EXISTS chat_message CASCADE;
DROP TABLE IF EXISTS prescription CASCADE;
DROP TABLE IF EXISTS dossier_medical CASCADE;
DROP TABLE IF EXISTS rendez_vous CASCADE;
DROP TABLE IF EXISTS medecin CASCADE;
DROP TABLE IF EXISTS patient CASCADE;
DROP TABLE IF EXISTS specialite CASCADE;
DROP TABLE IF EXISTS app_user CASCADE;

-- Tables v3
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS prescription_items CASCADE;
DROP TABLE IF EXISTS prescriptions CASCADE;
DROP TABLE IF EXISTS consultations CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS specialties CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(255) NOT NULL CHECK (role IN ('PATIENT', 'DOCTOR', 'ADMIN')),
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE specialties (
    id   BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE doctors (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT       NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    first_name   VARCHAR(255) NOT NULL,
    last_name    VARCHAR(255) NOT NULL,
    specialty_id BIGINT       NOT NULL REFERENCES specialties(id)
);

CREATE TABLE patients (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT       NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    first_name      VARCHAR(255) NOT NULL,
    last_name       VARCHAR(255) NOT NULL,
    cin             VARCHAR(255) NOT NULL UNIQUE,
    birth_date      DATE,
    phone           VARCHAR(255),
    address         VARCHAR(255),
    blood_type      VARCHAR(255) CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    medical_history TEXT,
    allergies       TEXT,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE appointments (
    id         BIGSERIAL PRIMARY KEY,
    patient_id BIGINT       NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id  BIGINT       NOT NULL REFERENCES doctors(id),
    date_time  TIMESTAMP    NOT NULL,
    type       VARCHAR(255) NOT NULL CHECK (type IN ('IN_PERSON', 'ONLINE')),
    status     VARCHAR(255) NOT NULL DEFAULT 'PENDING'
               CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'DONE')),
    reason     VARCHAR(255),
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Remplace dossier_medical : diagnostic, notes et examens sont portes par la consultation.
-- room_name = smartcare-<uuid>, jamais l'id du rendez-vous.
CREATE TABLE consultations (
    id              BIGSERIAL PRIMARY KEY,
    appointment_id  BIGINT NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
    room_name       VARCHAR(255) UNIQUE,
    started_at      TIMESTAMP,
    ended_at        TIMESTAMP,
    diagnosis       TEXT,
    notes           TEXT,
    requested_exams TEXT
);

CREATE TABLE prescriptions (
    id              BIGSERIAL PRIMARY KEY,
    consultation_id BIGINT    NOT NULL UNIQUE REFERENCES consultations(id) ON DELETE CASCADE,
    issued_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    instructions    TEXT
);

CREATE TABLE prescription_items (
    id              BIGSERIAL PRIMARY KEY,
    prescription_id BIGINT       NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
    medication      VARCHAR(255) NOT NULL,
    dosage          VARCHAR(255),
    frequency       VARCHAR(255),
    duration        VARCHAR(255)
);

CREATE TABLE chat_messages (
    id             BIGSERIAL PRIMARY KEY,
    appointment_id BIGINT       NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    sender_role    VARCHAR(255) NOT NULL CHECK (sender_role IN ('PATIENT', 'DOCTOR')),
    content        TEXT         NOT NULL,
    created_at     TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor  ON appointments(doctor_id);
CREATE INDEX idx_appointments_status  ON appointments(status);
CREATE INDEX idx_items_prescription   ON prescription_items(prescription_id);
CREATE INDEX idx_chat_appt_created    ON chat_messages(appointment_id, created_at);
