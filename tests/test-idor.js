const assert = require("node:assert/strict");
const app = require("../src/app");

async function runTests() {
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    console.log("=== Iniciando verificação automatizada OneCheck (IDOR/BOLA) ===\n");

    // 1. Sem autenticação -> HTTP 401
    const unauthRes = await fetch(`${baseUrl}/seguro/documentos/doc-101`);
    assert.equal(unauthRes.status, 401, "Deve retornar 401 sem sessão");
    console.log("[PASS] 1. Acesso sem sessão retorna 401 Unauthorized.");

    // 2. Autenticar como Bob (id: 2)
    const loginBobRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "bob" })
    });
    assert.equal(loginBobRes.status, 200, "Login de Bob deve retornar 200");
    const bobCookie = loginBobRes.headers.get("set-cookie").split(";")[0];
    console.log("[PASS] 2. Bob autenticado com sucesso e cookie de sessão emitido.");

    // 3. Bob acessa doc-101 (de Alice) na rota VULNERÁVEL -> HTTP 200 (falha IDOR/BOLA)
    const vulnRes = await fetch(`${baseUrl}/vulneravel/documentos/doc-101`, {
      headers: { Cookie: bobCookie }
    });
    assert.equal(vulnRes.status, 200, "Rota vulnerável permite leitura indevida (200)");
    console.log("[PASS] 3. Rota /vulneravel/documentos/doc-101 retornou 200 para Bob (falha BOLA demonstrada).");

    // 4. Bob acessa doc-101 (de Alice) na rota SEGURA -> HTTP 403 (acesso bloqueado)
    const secureBobRes = await fetch(`${baseUrl}/seguro/documentos/doc-101`, {
      headers: { Cookie: bobCookie }
    });
    assert.equal(secureBobRes.status, 403, "Rota segura deve bloquear Bob com 403");
    console.log("[PASS] 4. Rota /seguro/documentos/doc-101 bloqueou Bob com 403 Forbidden.");

    // 5. Autenticar como Alice (id: 1) e acessar doc-101 na rota SEGURA -> HTTP 200
    const loginAliceRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "alice" })
    });
    assert.equal(loginAliceRes.status, 200, "Login de Alice deve retornar 200");
    const aliceCookie = loginAliceRes.headers.get("set-cookie").split(";")[0];

    const secureAliceRes = await fetch(`${baseUrl}/seguro/documentos/doc-101`, {
      headers: { Cookie: aliceCookie }
    });
    assert.equal(secureAliceRes.status, 200, "Proprietária Alice deve acessar seu próprio documento");
    console.log("[PASS] 5. Rota /seguro/documentos/doc-101 permitiu acesso legítimo de Alice (200 OK).");

    console.log("\n=== Todos os testes passaram com sucesso! ===");
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error("Falha na verificação:", err);
  process.exit(1);
});
