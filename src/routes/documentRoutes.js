const express = require("express");
const { requireAuth } = require("../middlewares/authMiddleware");
const documentController = require("../controllers/documentController");

const router = express.Router();

// Ambas as rotas exigem autenticação válida (requireAuth),
// mas apenas a rota /seguro aplica autorização por objeto.
router.get("/vulneravel/documentos/:id", requireAuth, documentController.getDocumentVulnerable);
router.get("/seguro/documentos/:id", requireAuth, documentController.getDocumentSecure);

module.exports = router;
