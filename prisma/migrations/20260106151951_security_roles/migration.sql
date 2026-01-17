-- Schema access
GRANT CONNECT ON DATABASE cleaning_service_db TO migration_user, app_user;
GRANT USAGE ON SCHEMA public TO migration_user, app_user;

-- migration_user = full control
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO migration_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO migration_user;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO migration_user;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT ALL ON TABLES TO migration_user;

-- app_user = no deletes
GRANT SELECT, INSERT, UPDATE
ON ALL TABLES IN SCHEMA public
TO app_user;

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO app_user;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
REVOKE DELETE ON TABLES FROM app_user;

-- revoke delete on all existing tables
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format(
      'REVOKE DELETE ON TABLE public.%I FROM app_user',
      r.tablename
    );
  END LOOP;
END $$;
