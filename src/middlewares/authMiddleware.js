const sessionModel = require("../models/sessionModel");

// Camada de Autenticação (AuthN): verifica APENAS quem é o sujeito ("quem é você?")
function requireAuth(req, res, next) {
  const sessionId = req.cookies && req.cookies.sid;
  const session = sessionModel.getSession(sessionId);

  if (!session) {
    return res.status(401).json({
      status: 401,
      error: "Não autenticado. Realize POST /auth/login antes de acessar este recurso."
    });
  }

  // Anexa identidade autenticada ao contexto da requisição
  req.user = {
    id: session.userId,
    username: session.username,
    role: session.role
  };
  req.sessionId = sessionId;

  return next();
}

module.exports = {
  requireAuth
};
