-- Smart Care - seed.sql (owner: Dev 3)
-- Mots de passe (hashes BCrypt fournis par Arij, PR #10) :
--   patient@smartcare.tn  -> Patient123!
--   doctor1/doctor2       -> Doctor123!
--   admin@smartcare.tn    -> Admin123!
-- A executer apres schema.sql (base vide : les ids partent de 1).

INSERT INTO users (email, password_hash, role) VALUES
 ('patient@smartcare.tn', '$2a$10$dFQJ0XcoUW3C7Sz8RqAASucQWMTjiUUVqM6vhM1/G7FAWyk4KUYEy', 'PATIENT'),
 ('doctor1@smartcare.tn', '$2a$10$qroCHMJJHCuO0OVR/eOi/utSm8nZTR6GOnBHlDqe5DvjiB.Rltf2C', 'DOCTOR'),
 ('doctor2@smartcare.tn', '$2a$10$qroCHMJJHCuO0OVR/eOi/utSm8nZTR6GOnBHlDqe5DvjiB.Rltf2C', 'DOCTOR'),
 ('admin@smartcare.tn',   '$2a$10$KUMS7bD6JEAc7FbW608hcOMd8XYDCRvrQa02SL8mT2iKHOeBRJb..', 'ADMIN');

INSERT INTO specialties (name) VALUES ('Médecine générale'), ('Cardiologie'), ('Dermatologie');

INSERT INTO patients (user_id, first_name, last_name, cin, birth_date, phone, address, blood_type, medical_history, allergies) VALUES
 (1, 'Sara', 'Amri', '12345678', '2000-05-14', '22123456', 'Sidi Bouzid', 'O+', 'Asthme léger', 'Pénicilline');

INSERT INTO doctors (user_id, first_name, last_name, specialty_id) VALUES
 (2, 'Karim', 'Ben Salah', 1),
 (3, 'Leila', 'Trabelsi', 2);

-- 1: PENDING | 2: ONLINE + CONFIRMED | 3: CANCELLED | 4: DONE
INSERT INTO appointments (patient_id, doctor_id, date_time, type, status, reason) VALUES
 (1, 1, NOW() + INTERVAL '2 days',  'IN_PERSON', 'PENDING',   'Fièvre persistante'),
 (1, 2, NOW() + INTERVAL '3 days',  'ONLINE',    'CONFIRMED', 'Contrôle cardiaque'),
 (1, 2, NOW() - INTERVAL '5 days',  'IN_PERSON', 'CANCELLED', 'Palpitations'),
 (1, 1, NOW() - INTERVAL '10 days', 'IN_PERSON', 'DONE',      'Consultation générale');

-- Consultation 1 : RDV 4 (DONE). Consultation 2 : RDV 2 (ONLINE + CONFIRMED, salle deja creee).
INSERT INTO consultations (appointment_id, room_name, started_at, ended_at, diagnosis, notes, requested_exams) VALUES
 (4, NULL, NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days' + INTERVAL '25 minutes',
  'Rhinopharyngite virale',
  'Repos, hydratation. Contrôle si fièvre > 3 jours.',
  'NFS, CRP'),
 (2, 'smartcare-8a42b7c0-1e5d-4f93-b6a2-7c9d3e1f5b02', NULL, NULL, NULL, NULL, NULL);

INSERT INTO prescriptions (consultation_id, issued_at, instructions) VALUES
 (1, NOW() - INTERVAL '10 days', 'Ne pas dépasser 3 g de paracétamol par jour.');

INSERT INTO prescription_items (prescription_id, medication, dosage, frequency, duration) VALUES
 (1, 'Paracétamol', '1 g',   '1 comprimé toutes les 8 heures', '3 jours'),
 (1, 'Sérum physiologique', '2 gouttes par narine', '3 fois par jour', '5 jours');

-- Message du docteur 2 (user 3) dans la consultation 2
INSERT INTO chat_messages (consultation_id, sender_user_id, content) VALUES
 (2, 3, 'Bonjour, je vous retrouve dans la salle vidéo.');
