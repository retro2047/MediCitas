-- Agrega el rol 'admin' a los usuarios (se corre UNA vez en el servidor).
-- No borra ni cambia ningún dato: solo reemplaza la regla que dice qué roles valen.
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_rol_check;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_rol_check CHECK (rol IN ('paciente', 'medico', 'admin'));