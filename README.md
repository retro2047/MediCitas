# MediCitas

Aplicación móvil para gestionar citas médicas y expedientes clínicos, con **modo sin conexión** y sincronización automática.

![React Native](https://img.shields.io/badge/React_Native-Expo-blue) ![Node.js](https://img.shields.io/badge/Node.js-Express-green) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791) ![AWS](https://img.shields.io/badge/AWS-EC2-orange)

Proyecto de la asignatura **Desarrollo de Aplicaciones Móviles II (DAM-235)** — Universidad de El Salvador, Facultad Multidisciplinaria de Occidente.

## Capturas

| Inicio de sesión | Citas del paciente | Agenda del médico |
|---|---|---|
| ![Login](docs/capturas/login.png) | ![Citas](docs/capturas/citas.png) | ![Agenda](docs/capturas/agenda.png) |

| Expediente | Panel de administrador | Modo oscuro |
|---|---|---|
| ![Expediente](docs/capturas/expediente.png) | ![Admin](docs/capturas/admin.png) | ![Modo oscuro](docs/capturas/oscuro.png) |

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

### Cómo funciona el modo sin conexión

1. Cada respuesta de la API se guarda en SQLite, así la app muestra datos aunque no haya internet.
2. Si el usuario cancela una cita o escribe una nota sin conexión, el cambio se aplica en SQLite y se guarda en una **cola de sincronización** (`cola_sync`).
3. Al volver la conexión, la app envía la cola en orden. Las notas creadas sin conexión llevan un UUID generado en el teléfono, así el servidor no las duplica si se reenvían.

### Seguridad

- Contraseñas cifradas con **bcrypt** y sesión con **JWT** que incluye el rol del usuario.
- Cada ruta de la API valida el rol, y un paciente o médico solo puede ver y modificar **sus propios** datos.
- La API se sirve solo por **HTTPS**. Las credenciales viven en variables de entorno, nunca en el repositorio.

## Integrantes y aporte

| Carnet | Integrante | Aporte principal |
|---|---|---|
| HS23005 | **Hernández Salinas, Noel Alejandro** | Base de datos y API REST (Node.js/Express, PostgreSQL, JWT), primera versión de la app móvil, rol de administrador y fotos de perfil, despliegue en AWS EC2 con HTTPS y configuración de EAS para el APK, correcciones de la sincronización sin conexión |
| AA23028 | **Anzora Aldana, Gerardo Alexis** | Modo sin conexión (SQLite, DAOs y servicio de sincronización), modo oscuro, pantalla de perfil, identidad de la app y GitHub Action para compilar el APK |

> La API estuvo desplegada en AWS EC2 durante el curso; actualmente no está en línea. Para probar el proyecto, seguí las instrucciones de abajo.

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

## Cómo probarlo

- **Paciente:** creá una cuenta desde la pantalla de registro.
- **Médico:** registrate con uno de los carnets precargados en `seed.sql` (por ejemplo, `CM-12345`).
- **Administrador:** se crea con `node scripts/crear-admin.js`.
