const API = 'http://localhost:3000';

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

    // 1. El médico ve la lista de sus pacientes (los que han tenido cita con él)
    const pacientes = await pedir('GET', '/historial/pacientes', tokenMedico);

    // 2. Agrega una nota de consulta al expediente del primero
    const nota = await pedir('POST', '/historial', tokenMedico, {
        paciente_id: pacientes[0].id,
        tipo: 'consulta',
        titulo: 'Control General',
        descripcion: 'Presión arterial normal. Sin observaciones relevantes.',
        resultado: 'Sin novedades',
    });

    // 3. Agrega una receta
    await pedir('POST', '/historial', tokenMedico, {
        paciente_id: pacientes[0].id,
        tipo: 'receta',
        titulo: 'Acetaminofén 500 mg',
        descripcion: '1 tableta cada 8 horas por 3 días.',
    });

    // 4. Edita la primera nota ("Editar Nota")
    await pedir('PATCH', `/historial/${nota.id}`, tokenMedico, {
        descripcion: 'Presión arterial 120/80. Sin observaciones relevantes.',
    });

    // 5. El médico abre el expediente del paciente
    await pedir('GET', `/historial/pacientes/${pacientes[0].id}`, tokenMedico);

    // 6. El paciente ve su historial completo, y solo sus recetas
    await pedir('GET', '/historial', tokenPaciente);
    await pedir('GET', '/historial?tipo=receta', tokenPaciente);
}

main();