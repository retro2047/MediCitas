-- Foto de perfil de pacientes y médicos (se corre UNA vez en el servidor).
-- Solo agrega una columna vacía; no cambia ningún dato existente.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS foto_url TEXT;
