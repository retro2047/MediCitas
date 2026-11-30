# MediCitas

Aplicación móvil empresarial para gestionar citas médicas y expedientes clínicos.
Proyecto de la asignatura **Desarrollo de Aplicaciones Móviles II (DAM-235)** — Universidad de El Salvador, Facultad Multidisciplinaria de Occidente.

| Carnet | Integrante |
|---|---|
| AA23028 | Anzora Aldana, Gerardo Alexis |
| HS23005 | Hernández Salinas, Noel Alejandro |

## Funcionalidades

- **Paciente:** registro e inicio de sesión, agendar, reprogramar y cancelar citas, historial médico (consultas, recetas y resultados), avisos de la clínica y perfil.
- **Médico:** agenda de citas, lista de pacientes, expediente de cada paciente, notas de consulta (crear y editar) y perfil.
- **Administrador:** gestión de avisos (crear, editar, eliminar), registro de médicos con horarios automáticos y restablecimiento de contraseñas.
- **Modo sin conexión:** los datos se guardan en SQLite (modelo DAO) y los cambios hechos sin internet se sincronizan automáticamente con la API al recuperar la conexión.
- **Modo oscuro** y diseño basado en los mockups de Figma.

## Arquitectura

```
App móvil (React Native + Expo)  ──HTTPS──>  API REST (Node.js + Express)  ──>  PostgreSQL
   SQLite local + DAOs                        AWS EC2 · Caddy · PM2
```

## Estructura del repositorio

```
backend/          API REST
  db/             schema.sql, seed.sql y migraciones
  public/         imágenes de los avisos
  scripts/        crear-admin.js (crea la cuenta de administrador)
  src/            index.js, rutas, middleware y conexión a la base de datos
movil/            aplicación móvil
  src/app/        pantallas (Expo Router): paciente, medico, admin
  src/bd/         SQLite y DAOs (CitaDAO, RegistroDAO, AvisoDAO, PacienteDAO, ColaSyncDAO)
  src/servicios/  API y sincronización
  src/componentes, contexto, hooks, utilidades, constantes
```

## Ejecutar el backend

```bash
cd backend
npm install
cp .env.example .env        # llenar los datos de PostgreSQL y JWT_SECRET
psql -U postgres -d medicitas -f db/schema.sql
psql -U postgres -d medicitas -f db/seed.sql
node scripts/crear-admin.js # crea la cuenta de administrador
node src/index.js
```

## Ejecutar la app

```bash
cd movil
npm install
npx expo start
```

La dirección de la API se configura en `movil/src/config.js`.
El APK de Android se genera con `eas build -p android --profile preview`.
