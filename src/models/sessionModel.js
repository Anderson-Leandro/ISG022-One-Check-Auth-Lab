const crypto = require("crypto");

// Armazenamento de sessões em memória (stateful)
const sessions = new Map();
const SESSION_TTL_MS = 15 * 60 * 1000; // 15 minutos

function createSession(user) {
  const sessionId = crypto.randomBytes(24).toString("hex");
  const sessionData = {
    sessionId,
    userId: user.id,
    username: user.username,
    role: user.role,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS
  };
  sessions.set(sessionId, sessionData);
  return sessionData;
}

function getSession(sessionId) {
  if (!sessionId) return null;
  const session = sessions.get(sessionId);
  if (!session) return null;

  if (Date.now() > session.expiresAt) {
    sessions.delete(sessionId);
    return null;
  }
  return session;
}

function destroySession(sessionId) {
  if (sessionId) {
    sessions.delete(sessionId);
  }
}

module.exports = {
  createSession,
  getSession,
  destroySession,
  SESSION_TTL_MS
};
