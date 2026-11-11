SET client_encoding = 'UTF8';

INSERT INTO especialidades (nombre) VALUES
    ('Medicina General'),
    ('Odontología'),
    ('Pediatría'),
    ('Cardiología'),
    ('Dermatología'),
    ('Neurología');

INSERT INTO medicos (carnet, nombre, fecha_nacimiento, especialidad_id) VALUES
    ('CM-12345', 'Dr. Ramírez López',   '1986-04-10', 1),
    ('CM-23456', 'Dra. Flores Mendoza', '1990-09-22', 2),
    ('CM-34567', 'Dr. Martínez Vega',   '1982-01-15', 3),
    ('CM-45678', 'Dra. Castillo Rivas', '1979-06-30', 4),
    ('CM-56789', 'Dra. Herrera Campos', '1988-03-12', 5),
    ('CM-67890', 'Dr. Guevara Molina',  '1984-11-05', 6);

INSERT INTO horarios (medico_id, fecha_hora, sede)
SELECT
    m.id,
    (d::date + h) AT TIME ZONE 'America/El_Salvador',
    CASE WHEN m.especialidad_id = 2 THEN 'Sede Central, Nivel 2'
        ELSE 'Sede Central, Planta Baja' END
FROM medicos m
CROSS JOIN generate_series('2026-11-16'::date, '2026-12-18'::date, interval '1 day') AS d
CROSS JOIN unnest(ARRAY['08:00', '09:00', '10:00', '11:00', '14:00', '15:00']::time[]) AS h
WHERE extract(isodow FROM d) BETWEEN 1 AND 5;

INSERT INTO avisos (titulo, descripcion, etiqueta, vigente_hasta) VALUES
    ('Jornada de Vacunación - Diciembre 2026',
    'La clínica realizará jornadas de vacunación gratuitas del 1 al 12 de diciembre. Acude a recepción con tu documento de identidad.',
    'Aviso importante',
    '2026-12-12'),
    ('Cierre por Mantenimiento - Diciembre 2026',
    'La clínica estará cerrada por mantenimiento del 20 al 22 de diciembre. Planifica tus citas con anticipación.',
    'Aviso importante',
    '2026-12-22');