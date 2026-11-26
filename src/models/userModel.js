// Usuários fictícios isolados para demonstração (sem credenciais ou dados reais)
const users = [
  { id: 1, username: "alice", role: "user", displayName: "Alice Silva" },
  { id: 2, username: "bob", role: "user", displayName: "Bob Santos" }
];

function findByUsername(username) {
  return users.find((u) => u.username === username) || null;
}

function findById(id) {
  return users.find((u) => u.id === id) || null;
}

module.exports = {
  findByUsername,
  findById
};
