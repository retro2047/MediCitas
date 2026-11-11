async function main() {
    const respuesta = await fetch('http://localhost:3000/auth/registro/medico', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            usuario: 'dr.ramirez',
            password: 'medico1234',
            carnet: 'CM-12345',
        }),
    });

    console.log('Status:', respuesta.status);
    console.log(await respuesta.text());
}

main();