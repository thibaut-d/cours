const { creer, repondre } = require('../session');

// Azure Functions vérifie la clé. Cette étape ne donne aucun accès direct à Microsoft.
module.exports = async function lecture() {
  try {
    return repondre(200, creer());
  } catch {
    return repondre(503);
  }
};
