# OneCheck Lab — Autenticação, Autorização e Gestão Segura de Sessões

Laboratório prático desenvolvido pelo **Grupo OneCheck** para o seminário da disciplina **ISG022 — Segurança no Desenvolvimento de Aplicações** (FATEC Mauá).

## 1. Finalidade do Projeto

Demonstrar, em ambiente local isolado e reproduzível com **Node.js + Express** (organizado em arquitetura **MVC**), por que **autenticar um usuário não garante autorização** sobre recursos específicos e como mitigar vulnerabilidades de **IDOR (*Insecure Direct Object Reference*) / BOLA (*Broken Object Level Authorization*)**.

O projeto compara lado a lado:
1. **Rota Vulnerável (`GET /vulneravel/documentos/:id`)**: valida apenas se o usuário possui uma sessão autenticada (`401` se ausente), permitindo que qualquer usuário logado leia documentos pertencentes a terceiros (`200 OK`).
2. **Rota Protegida (`GET /seguro/documentos/:id`)**: aplica **Controle de Acesso por Objeto** no *backend*, exigindo que o proprietário do recurso corresponda ao usuário autenticado na sessão (`doc.ownerId === req.user.id`), bloqueando acessos cruzados com `403 Forbidden` e registrando log estruturado de auditoria.

> **Aviso de Segurança:** Este repositório utiliza exclusivamente identidades e documentos fictícios em memória (`alice` e `bob`), sem conexão com serviços externos, segredos reais ou dados pessoais.

---

## 2. Estrutura do Projeto (Arquitetura MVC)

```text
onecheck-lab-authz/
├── src/
│   ├── models/
│   │   ├── userModel.js         # Identidades fictícias (Alice id=1, Bob id=2)
│   │   ├── sessionModel.js      # Gestão stateful de sessões em memória com TTL
│   │   └── documentModel.js     # Documentos sintéticos associados a ownerId
│   ├── views/
│   │   └── responseView.js      # Formatação padronizada das respostas HTTP/JSON
│   ├── controllers/
│   │   ├── authController.js    # Login/Logout e emissão de cookie seguro (HttpOnly, SameSite)
│   │   └── documentController.js# Comparação entre rota vulnerável e rota com controle de objeto
│   ├── middlewares/
│   │   └── authMiddleware.js    # Verificação de identidade autenticada (AuthN)
│   ├── routes/
│   │   ├── authRoutes.js        # Endpoints /auth/login e /auth/logout
│   │   └── documentRoutes.js    # Endpoints /vulneravel/documentos/:id e /seguro/documentos/:id
│   ├── app.js                   # Configuração do Express e middlewares globais
│   └── server.js                # Inicialização do servidor HTTP
├── tests/
│   └── test-idor.js             # Teste automatizado reproduzível (401, 200 vulnerável, 403 seguro, 200 dono)
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 3. Como Executar

### Opção A — Execução via Docker Compose (Recomendado)

**Pré-requisitos:** Docker e Docker Compose instalados.

1. Na raiz da pasta `onecheck-lab-authz`, suba o contêiner:
   ```bash
   docker compose up --build
   ```
2. A API estará disponível em `http://localhost:3000`.
3. Para executar a suíte de testes automatizados dentro do contêiner:
   ```bash
   docker compose exec onecheck-lab npm test
   ```
4. Para encerrar o ambiente:
   ```bash
   docker compose down
   ```

---

### Opção B — Execução Local com Node.js

**Pré-requisitos:** Node.js 18+ (recomendado Node.js 20 LTS) e `npm`.

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor:
   ```bash
   npm start
   ```
3. Em outro terminal, rode o teste automatizado de demonstração:
   ```bash
   npm test
   ```

---

## 4. Roteiro de Demonstração Manual (via `curl`)

Com o servidor rodando em `http://localhost:3000`:

1. **Autenticar como `bob` (`id = 2`) e salvar o cookie de sessão:**
   ```bash
   curl -i -c cookies_bob.txt -X POST http://localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"bob"}'
   ```
   *Observe o cabeçalho `Set-Cookie: sid=...; HttpOnly; SameSite=Lax`.*

2. **Explorar a falha IDOR/BOLA na rota vulnerável acessando o `doc-101` (pertencente a `alice`):**
   ```bash
   curl -i -b cookies_bob.txt http://localhost:3000/vulneravel/documentos/doc-101
   ```
   *Resultado esperado:* **`HTTP 200 OK`** — `bob` autenticado consegue ler dados privados de `alice`.

3. **Testar o bloqueio na rota protegida com controle de acesso por objeto:**
   ```bash
   curl -i -b cookies_bob.txt http://localhost:3000/seguro/documentos/doc-101
   ```
   *Resultado esperado:* **`HTTP 403 Forbidden`** — acesso indevido bloqueado e evento registrado no log do servidor.

4. **Confirmar que o acesso legítimo da proprietária (`alice`) continua funcionando:**
   ```bash
   curl -i -c cookies_alice.txt -X POST http://localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"alice"}'

   curl -i -b cookies_alice.txt http://localhost:3000/seguro/documentos/doc-101
   ```
   *Resultado esperado:* **`HTTP 200 OK`**.
