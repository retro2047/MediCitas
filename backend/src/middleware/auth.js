const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
    const header = req.headers.authorization || '';
    const [tipo, token] = header.split(' ');

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Falta el token de sesion' });
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ error: 'Sesion invalida o expirada' });
    }
}

function soloRol(rol) {
    return (req, res, next) => {
        if (req.usuario.rol !== rol) {
            return res.status(403).json({ error: 'No tienes permiso para esta acción' });
        }
        next();
    };
}

module.exports = { verificarToken, soloRol };

