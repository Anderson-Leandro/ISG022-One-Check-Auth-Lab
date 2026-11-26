const userModel = require("../models/userModel");
const sessionModel = require("../models/sessionModel");
const responseView = require("../views/responseView");

function login(req, res) {
  const { username } = req.body || {};
  const user = userModel.findByUsername(username);

  if (!user) {
    return res.status(401).json({
      status: 401,
      error: "Usuário de demonstração inválido. Utilize 'alice' ou 'bob'."
    });
  }

  // Rotação preventiva caso já exista cookie anterior
  if (req.cookies && req.cookies.sid) {
    sessionModel.destroySession(req.cookies.sid);
  }

  const session = sessionModel.createSession(user);
  const isProd = process.env.NODE_ENV === "production";

  const cookieOptions = {
    httpOnly: true, // Impede leitura via JavaScript (mitiga exfiltração em XSS)
    secure: isProd, // Em produção exige HTTPS (em localhost HTTP permite teste local)
    sameSite: "lax", // Reduz exposição a CSRF
    maxAge: sessionModel.SESSION_TTL_MS,
    path: "/"
  };

  res.cookie("sid", session.sessionId, cookieOptions);

  return responseView.renderLoginSuccess(res, user, {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    maxAgeMs: cookieOptions.maxAge
  });
}

function logout(req, res) {
  if (req.cookies && req.cookies.sid) {
    sessionModel.destroySession(req.cookies.sid);
  }
  res.clearCookie("sid", { path: "/" });
  return responseView.renderLogoutSuccess(res);
}

module.exports = {
  login,
  logout
};
