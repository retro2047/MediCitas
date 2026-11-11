async function main() {
  // 1. Iniciar sesión
    const resLogin = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario: process.argv[2], password: process.argv[3] }),
    });
    const login = await resLogin.json();
    console.log('LOGIN  Status:', resLogin.status);
    console.log(login);

        if (!login.token) return;

  // 2. Pedir el perfil usando el token
    const resPerfil = await fetch('http://localhost:3000/auth/perfil', {
        headers: { Authorization: `Bearer ${login.token}` },
    });
    console.log('PERFIL Status:', resPerfil.status);
    console.log(await resPerfil.json());
}

main();