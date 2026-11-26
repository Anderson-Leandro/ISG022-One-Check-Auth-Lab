// Camada View (Apresentação JSON padronizada para a API)
function renderLoginSuccess(res, user, cookieAttributes) {
  return res.status(200).json({
    message: `Autenticado com sucesso como ${user.username}`,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    },
    cookiePolicy: cookieAttributes
  });
}

function renderLogoutSuccess(res) {
  return res.status(200).json({
    message: "Sessão encerrada e cookie invalidado com sucesso."
  });
}

function renderDocument(res, document, mode) {
  return res.status(200).json({
    mode,
    document
  });
}

function renderForbidden(res, actor, resourceId) {
  return res.status(403).json({
    status: 403,
    error: "Acesso negado (403 Forbidden): você não possui autorização sobre este objeto.",
    details: {
      authenticatedUser: actor.username,
      requestedResourceId: resourceId
    }
  });
}

function renderNotFound(res, message) {
  return res.status(404).json({
    status: 404,
    error: message
  });
}

module.exports = {
  renderLoginSuccess,
  renderLogoutSuccess,
  renderDocument,
  renderForbidden,
  renderNotFound
};
