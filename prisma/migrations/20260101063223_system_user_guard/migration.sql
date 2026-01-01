-- check for system user guard
ALTER TABLE users
ADD CONSTRAINT chk_system_user
CHECK (
  role <> 'SYSTEM'
  OR id = '00000000-0000-0000-0000-000000000000'
);

-- password should not be nullable if there is no provider
ALTER TABLE users 
ADD CONSTRAINT chk_password_nullable
CHECK (
  (password IS NULL AND provider <> NULL) OR
  (password IS NOT NULL AND length(password) >= 8 AND password ~ '[A-Z]' AND password ~ '[a-z]' AND password ~ '[0-9]')
) ;