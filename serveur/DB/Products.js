const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  reference: String,
  dateDeReception: String,
  dateDajout: String,
  ExpedDest: String,
  nature: String,
  userId: String,
  fichier: {
    filename: String, // Nom du fichier
    contentType: String, // Type MIME du fichier (par exemple, "application/pdf")
    originalname: String, // Nom original du fichier uploadé
  },
  objet: String,
  Expediteur: String, // Ajouté pour le suivi du département d'origine
  isNew: { type: Boolean, default: true }, // Pour la notification de réception
  annotation: String, // Ajouté pour les annotations lors de l'affectation
  isHandled: { type: Boolean, default: false }, // Marqué comme traité (pour ne plus apparaître en Boite)
  hiddenHistoriqueByDept: { type: [String], default: [] }, // Départements pour lesquels l'historique est masqué
});

module.exports = mongoose.model("products", productSchema);
