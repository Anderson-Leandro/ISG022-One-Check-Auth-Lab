// Documentos sintéticos pertencentes a usuários distintos
const documents = [
  {
    id: "doc-101",
    ownerId: 1,
    title: "Relatório Financeiro Confidencial - Alice",
    classification: "RESTRITO",
    content: "Dados internos pertencentes exclusivamente à usuária Alice (id=1)."
  },
  {
    id: "doc-202",
    ownerId: 2,
    title: "Planejamento Pessoal - Bob",
    classification: "PRIVADO",
    content: "Anotações internas pertencentes exclusivamente ao usuário Bob (id=2)."
  }
];

function findDocumentById(id) {
  return documents.find((doc) => doc.id === id) || null;
}

module.exports = {
  findDocumentById
};
