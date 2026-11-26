const documentModel = require("../models/documentModel");
const responseView = require("../views/responseView");

// [VULNERÁVEL - IDOR/BOLA]
// Confia apenas no middleware requireAuth (autenticação), mas omite validação de posse do objeto.
function getDocumentVulnerable(req, res) {
  const { id } = req.params;
  const doc = documentModel.findDocumentById(id);

  if (!doc) {
    return responseView.renderNotFound(res, "Documento não encontrado.");
  }

  // FALHA: não verifica se doc.ownerId === req.user.id
  return responseView.renderDocument(res, doc, "VULNERAVEL_SEM_CONTROLE_DE_OBJETO");
}

// [SEGURO - CONTROLE DE ACESSO POR OBJETO]
// Exige autenticação + valida explicitamente se o sujeito autenticado é dono do recurso.
function getDocumentSecure(req, res) {
  const { id } = req.params;
  const doc = documentModel.findDocumentById(id);

  if (!doc) {
    return responseView.renderNotFound(res, "Documento não encontrado.");
  }

  // Checagem de autorização no nível do objeto (Object-Level Access Control)
  if (doc.ownerId !== req.user.id) {
    console.warn(
      JSON.stringify({
        event: "ACCESS_DENIED_BOLA_IDOR",
        timestamp: new Date().toISOString(),
        actorId: req.user.id,
        actorUsername: req.user.username,
        targetResourceId: doc.id,
        resourceOwnerId: doc.ownerId,
        route: req.originalUrl
      })
    );
    return responseView.renderForbidden(res, req.user, doc.id);
  }

  return responseView.renderDocument(res, doc, "SEGURO_COM_CONTROLE_DE_OBJETO");
}

module.exports = {
  getDocumentVulnerable,
  getDocumentSecure
};
