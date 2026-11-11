const API = 'http://localhost:3000';

// Envía una petición y muestra el resultado
async function pedir(metodo, ruta, token, body) {
    const respuesta = await fetch(API + ruta, {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
    });
    const datos = await respuesta.json();
    console.log(`\n${metodo} ${ruta} → ${respuesta.status}`);
    console.log(datos);
    return datos;
}

async function login(usuario, password) {
    const datos = await pedir('POST', '/auth/login', null, { usuario, password });
    return datos.token;
}

async function main() {
    const tokenPaciente = await login('carlos', 'secreta123');
    const tokenMedico = await login('dr.ramirez', 'medico1234');

    // Flujo de "Programar cita": especialidad → médico → horario
    const medicos = await pedir('GET', '/medicos?especialidad_id=1');
    const horarios = await pedir('GET', `/medicos/${medicos[0].id}/horarios`);

    // Agendar en el primer horario libre
    const cita = await pedir('POST', '/citas', tokenPaciente, {
        horario_id: horarios[0].id,
        motivo: 'Control de rutina anual',
    });

    // Intentar reservar el mismo horario otra vez → 409
    await pedir('POST', '/citas', tokenPaciente, { horario_id: horarios[0].id });

    // El médico confirma
    await pedir('PATCH', `/citas/${cita.id}/confirmar`, tokenMedico);

    // El paciente reprograma al segundo horario
    await pedir('PATCH', `/citas/${cita.id}/reprogramar`, tokenPaciente, {
        horario_id: horarios[1].id,
    });

    // Próximas citas del paciente y agenda del médico
    await pedir('GET', '/citas?proximas=1', tokenPaciente);
    await pedir('GET', '/citas?proximas=1', tokenMedico);

    // El paciente cancela
    await pedir('PATCH', `/citas/${cita.id}/cancelar`, tokenPaciente);
}

main();