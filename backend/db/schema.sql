SET client_encoding = 'UTF8';

DROP TABLE IF EXISTS avisos, registros_medicos, citas, horarios, pacientes, medicos, especialidades, usuarios CASCADE;

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TABLE usuarios (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario        VARCHAR(50)  NOT NULL UNIQUE,
    correo         VARCHAR(120) UNIQUE,
    password_hash  TEXT         NOT NULL,
    rol            VARCHAR(10)  NOT NULL CHECK (rol IN ('paciente', 'medico', 'admin')),
    notificaciones BOOLEAN      NOT NULL DEFAULT TRUE,
    foto_url       TEXT,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE especialidades (
    id               SERIAL         PRIMARY KEY,
    nombre           VARCHAR(100) NOT NULL UNIQUE,
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);


CREATE TABLE medicos (
    id               SERIAL        PRIMARY KEY,
    usuario_id       UUID          UNIQUE REFERENCES usuarios(id),
    carnet           VARCHAR(50)   NOT NULL UNIQUE,
    nombre           VARCHAR(100)  NOT NULL,
    fecha_nacimiento DATE          NOT NULL,
    especialidad_id  INT           NOT NULL REFERENCES especialidades(id),
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE horarios (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    medico_id   INT          NOT NULL REFERENCES medicos(id),
    fecha_hora  TIMESTAMPTZ  NOT NULL,
    sede        VARCHAR(80)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    UNIQUE (medico_id, fecha_hora)
);

CREATE TABLE pacientes (
    id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id       UUID          NOT NULL UNIQUE REFERENCES usuarios(id),
    dui              VARCHAR(10)   NOT NULL UNIQUE CHECK (dui ~ '^[0-9]{8}-[0-9]$'),
    nombre           VARCHAR(100)  NOT NULL,
    fecha_nacimiento DATE          NOT NULL,
    telefono         VARCHAR(15),
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE citas (
    id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    paciente_id  UUID          NOT NULL REFERENCES pacientes(id),
    horario_id   UUID          NOT NULL REFERENCES horarios(id),
    motivo       VARCHAR(200),
    estado       VARCHAR(12)   NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada')),
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX citas_horario_activo ON citas (horario_id) WHERE estado <> 'cancelada';

CREATE TABLE registros_medicos (
    id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    paciente_id  UUID          NOT NULL REFERENCES pacientes(id),
    medico_id    INT           REFERENCES medicos(id),
    cita_id      UUID          REFERENCES citas(id),
    tipo         VARCHAR(10)   NOT NULL CHECK (tipo IN ('consulta', 'receta', 'resultado')),
    titulo       VARCHAR(100)  NOT NULL,
    descripcion  TEXT,
    resultado    VARCHAR(40),
    origen       VARCHAR(80),
    fecha        DATE          NOT NULL DEFAULT CURRENT_DATE,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE avisos (
    id             SERIAL        PRIMARY KEY,
    titulo         VARCHAR(120)  NOT NULL,
    descripcion    TEXT,
    etiqueta       VARCHAR(40),
    imagen_url     TEXT,
    vigente_hasta  DATE,
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_usuarios_updated       BEFORE UPDATE ON usuarios          FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_especialidades_updated BEFORE UPDATE ON especialidades    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_medicos_updated        BEFORE UPDATE ON medicos           FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_pacientes_updated      BEFORE UPDATE ON pacientes         FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_horarios_updated       BEFORE UPDATE ON horarios          FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_citas_updated          BEFORE UPDATE ON citas             FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_registros_updated      BEFORE UPDATE ON registros_medicos FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_avisos_updated         BEFORE UPDATE ON avisos            FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_citas_paciente      ON citas (paciente_id);
CREATE INDEX idx_citas_updated       ON citas (updated_at);
CREATE INDEX idx_registros_paciente  ON registros_medicos (paciente_id);
CREATE INDEX idx_registros_updated   ON registros_medicos (updated_at);
CREATE INDEX idx_horarios_fecha      ON horarios (fecha_hora);

