const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[OneCheck Lab] Servidor rodando em http://localhost:${PORT}`);
});
