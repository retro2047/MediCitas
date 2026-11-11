async function main() {
  const respuesta = await fetch('http://localhost:3000/auth/registro/paciente', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      usuario: 'carlos',
      password: 'secreta123',
      dui: '04567890-1',
      nombre: 'Carlos Contreras',
      fecha_nacimiento: '1994-03-15',
      telefono: '7777-1234',
    }),
  });

  const texto = await respuesta.text();
  console.log('Status:', respuesta.status);
  console.log(texto);
}

main();