-- This is an empty migration.
INSERT INTO users (id, email, role, provider, provider_id, password, status, created_by, created_at, last_modified_by, last_modified_at)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'system@cleaning-service.local',
  'ADMIN',
  'LOCAL',
  null,
  '$2a$10$tzMwJEMUT5M1TlQdJaZ5puSdVDTuXTmY4r4z17blIIzgZdVkxKTLW', -- bcrypt hash for 'Admin@123' with rounds = 10
  'ACTIVE',
  null,
  now(),
  null,
  now()
)
ON CONFLICT (id) DO NOTHING;
-- No changes to schema.