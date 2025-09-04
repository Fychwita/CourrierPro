const path = require("path");
const fs = require("fs").promises;
const mongoose = require("mongoose");

// Connexion MongoDB (utilise la config existante)
require("../DB/config");

const User = require("../DB/User");
const Product = require("../DB/Products");

async function emptyDirectorySafe(targetDir) {
  try {
    const resolved = path.resolve(targetDir);
    // Sécurité : on vérifie que l'on est bien dans serveur/files
    if (!resolved.endsWith(path.join("serveur", "files")) && !resolved.endsWith(path.join("server", "files")) && !resolved.endsWith(path.sep + "files")) {
      console.warn(`[AVERTISSEMENT] Le dossier à vider n'est pas celui attendu: ${resolved}`);
    }
    const entries = await fs.readdir(resolved, { withFileTypes: true });
    await Promise.all(
      entries.map(async (entry) => {
        const entryPath = path.join(resolved, entry.name);
        if (entry.isDirectory()) {
          // Vider récursivement puis supprimer le dossier
          await emptyDirectorySafe(entryPath);
          await fs.rmdir(entryPath).catch(() => {});
        } else {
          await fs.unlink(entryPath).catch(() => {});
        }
      })
    );
  } catch (err) {
    if (err && err.code === "ENOENT") return; // Dossier inexistant, OK
    console.error("Erreur lors du vidage du dossier:", err.message);
  }
}

async function main() {
  try {
    console.log("Connexion à MongoDB:", mongoose.connection.client?.s?.options?.dbName || "register");
    // Purge des collections
    const usersResult = await User.deleteMany({});
    const productsResult = await Product.deleteMany({});
    console.log(`Users supprimés: ${usersResult.deletedCount ?? 0}`);
    console.log(`Products supprimés: ${productsResult.deletedCount ?? 0}`);

    // Vidage du dossier de fichiers
    const filesDir = path.join(__dirname, "..", "files");
    console.log("Vidage du dossier:", filesDir);
    await emptyDirectorySafe(filesDir);
    console.log("Dossier des fichiers vidé.");
  } catch (error) {
    console.error("Erreur lors de la purge:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

main();


