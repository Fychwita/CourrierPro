const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

require("./DB/config");
const User = require("./DB/User");
const Product = require("./DB/Products");

const crypto = require("crypto");
const { sendVerificationEmail } = require("./DB/emailService"); 
// ----------------------------------------------------------------------------------
// const uploadDir = path.join(__dirname, "../pdfs");
const uploadDir = path.join(__dirname, "files");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

const app = express();
// app.use(express.static("public"));
app.use(cors());  // Utilisation du middleware cors
app.use(express.json());
app.use('/files', express.static(path.join(__dirname, 'files')));

// Regex pour la validation d'identifiant (acceptant chiffres, caractères spéciaux et lettres)
const identifierRegex = /^[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+$/;

app.post("/register", async (req, resp) => {
  const { nom, prenom, identifiant, password, fonction } = req.body; // Changer email en identifiant

  // Vérification si l'identifiant est déjà utilisé
  try {
    let existingUser = await User.findOne({ identifiant }); // Changer email en identifiant
    if (existingUser) {
      return resp.status(400).send("Cet identifiant est déjà utilisé.");
    }

    let user = new User({
      nom,
      prenom,
      identifiant, // Changer email en identifiant
      password,
      fonction,
      verificationToken: null, // Pas nécessaire si vous ne l'utilisez pas
      isVerified: true, // Pas besoin de vérification par email, donc mettre à true
    });

    let result = await user.save();

    // Pas d'envoi d'email
    result = result.toObject();
    delete result.password; // Supprimer le mot de passe avant d'envoyer la réponse

    resp.send(result);
  } catch (error) {
    console.error("Erreur lors de l'inscription :", error);
    resp.status(500).send("Erreur lors de l'inscription.");
  }
});


app.get("/verify-email", async (req, resp) => {
  const token = req.query.token;

  try {
    const user = await User.findOne({ verificationToken: token });

    if (!user) {
      return resp.status(400).send("Token invalide ou expiré.");
    }

    user.isVerified = true;
    user.verificationToken = undefined;

    await user.save();
    resp.send(
      "Email vérifié avec succès. Vous pouvez maintenant vous connecter."
    );
  } catch (error) {
    resp.status(500).send("Erreur lors de la vérification.");
  }
});

app.post("/login", async (req, resp) => {
  try {
    const { identifiant, password } = req.body;
    if (!identifiant || !password) {
      return resp.status(400).send({ result: "Identifiant et mot de passe requis" });
    }
    // Authentifier uniquement par identifiant + mot de passe
    const user = await User.findOne({ identifiant, password }).select("-password");
    if (!user) {
      return resp.status(401).send({ result: "no User found" });
    }
    // Retourner l'utilisateur (sa fonction/département est incluse dans le document)
      resp.send(user);
  } catch (error) {
    console.error("Erreur lors du login:", error);
    resp.status(500).send({ result: "Erreur serveur" });
  }
});

// Réinitialisation de mot de passe par identifiant
app.post("/reset-password", async (req, resp) => {
  try {
    const { identifiant, newPassword } = req.body;
    if (!identifiant || !newPassword) {
      return resp.status(400).json({ message: "Identifiant et nouveau mot de passe requis" });
    }
    const user = await User.findOneAndUpdate(
      { identifiant },
      { password: newPassword },
      { new: true }
    ).select("-password");
    if (!user) {
      return resp.status(404).json({ message: "Utilisateur introuvable" });
    }
    return resp.json({ success: true });
  } catch (error) {
    console.error("Erreur reset-password:", error);
    return resp.status(500).json({ message: "Erreur serveur" });
  }
});


// *************************product********************************************
app.post("/add-product", upload.single("fichier"), async (req, resp) => {
  const {
    reference,
    dateDeReception,
    dateDajout,
    ExpedDest,
    nature,
    objet,
    userId,
    Expediteur // <-- AJOUT ICI
  } = req.body;

  try {
    if (!req.file) {
      throw new Error("Aucun fichier téléchargé.");
    }

    const fichier = {
      filename: req.file.filename,
      contentType: req.file.mimetype,
      originalname: req.file.originalname,
    };

    const product = new Product({
      reference,
      dateDeReception,
      dateDajout,
      ExpedDest,
      nature,
      objet,
      fichier,
      userId,
      Expediteur // <-- AJOUT ICI
    });

    const result = await product.save();
    resp.send(result);
  } catch (error) {
    resp.status(500).send(error.message);
  }
});

app.get("/products/:id/pdf", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.fichier) {
      return res.status(404).send("PDF not found");
    }

    const filePath = path.join(uploadDir, product.fichier.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send("File not found");
    }

    res.set("Content-Type", "application/pdf");
    res.sendFile(filePath);
  } catch (error) {
    console.error("Error retrieving PDF:", error);
    res.status(500).send("Error retrieving PDF");
  }
});

// ************************************************
// *********************************************************
// Modification pour affectation
// Route pour transférer un produit de Table1 vers Table2
// Route pour transférer un produit de Table1 vers Table2
app.post('/transfer/:id', async (req, res) => {
  const { id } = req.params;
  const { departement, annotation } = req.body;

  try {
    // Récupérer le produit pour vérifier des règles métier
    const existing = await Product.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }
    // Empêcher l'affectation vers le même département que l'expéditeur
    if (existing.Expediteur === departement) {
      return res.status(400).json({ message: "Impossible d'affecter vers le même département que l'expéditeur" });
    }
    // Mettre à jour la date de réception à la date actuelle
    const currentDate = new Date().toISOString().split('T')[0];
    
    const updated = await Product.findByIdAndUpdate(
      id,
      { 
        ExpedDest: departement, 
        isNew: true,
        dateDeReception: currentDate, // Mettre à jour la date de réception (pour l'entrée "envoyé")
        annotation: annotation // Ajouter l'annotation
        // Ne pas marquer isHandled ici: le destinataire doit le voir dans Boite
      },
      { new: true }
    );
    console.log('Affectation produit:', updated); // <-- Ajout du log
    if (!updated) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }
    res.status(200).json({ message: "Produit affecté avec succès !" });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de l'affectation" });
  }
});

// Route pour récupérer le nombre de notifications non lues pour un département
app.get("/notifications", async (req, res) => {
  const { departement } = req.query;
  try {
    const count = await Product.countDocuments({
      ExpedDest: departement,
      Expediteur: { $ne: departement },
      isNew: true
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération des notifications" });
  }
});

// Route pour marquer comme lus tous les courriers reçus par un département
app.put("/notifications/mark-read", async (req, res) => {
  const { departement } = req.query;
  try {
    await Product.updateMany({
      ExpedDest: departement,
      Expediteur: { $ne: departement },
      isNew: true
    }, { isNew: false });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la mise à jour des notifications" });
  }
});

// Route pour la Boite : courriers reçus par un département
app.get("/inbox", async (req, res) => {
  try {
    const { departement, search } = req.query;
    if (!departement) return res.status(400).json({ message: "Département requis" });

    const baseQuery = {
      ExpedDest: departement,
      Expediteur: { $ne: departement },
      isHandled: { $ne: true }
    };

    let query = { ...baseQuery };

    // Recherche multi-termes: chaque terme doit matcher au moins un des champs
    if (search && search.trim()) {
      const terms = search.trim().split(/\s+/);
      query.$and = terms.map(term => {
        const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        return {
          $or: [
            { reference: rx },
            { objet: rx },
            { 'fichier.originalname': rx },
            { 'fichier.filename': rx },
            { ExpedDest: rx },
            { Expediteur: rx },
            { dateDeReception: rx },
            { dateDajout: rx },
            { annotation: rx }
          ]
        };
      });
    }

    // Tri serveur pour garantir l'ordre déterministe (dateDeReception desc, puis dateDajout desc, puis _id desc)
    const products = await Product
      .find(query)
      .sort({ dateDeReception: -1, dateDajout: -1, _id: -1 })
      .lean();

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ******************************************





app.get("/products", async (req, resp) => {
  try {
    const { departement } = req.query;
    let query = {};
    if (departement) {
      query.Expediteur = departement;
    }
    console.log('Recherche produits pour:', query);
    const products = await Product.find(query);
    console.log('Produits trouvés:', products);
    console.log('Nombre de produits trouvés pour département', departement + ':', products.length);
    if (products.length > 0) {
      resp.send(products);
    } else {
      resp.status(404).send({ message: "No products found" });
    }
  } catch (error) {
    console.error("Error fetching products:", error);
    resp.status(500).send({ message: "Internal server error" });
  }
});

// Route pour l'historique des documents
app.get("/historique", async (req, resp) => {
  try {
    const { departement, search } = req.query;
    let query = {};
    
    // Récupérer tous les documents liés au département (reçus et envoyés)
    query.$or = [
      { Expediteur: departement }, // Documents envoyés par le département
      { ExpedDest: departement }   // Documents reçus par le département
    ];
    
    // Recherche multi-termes
    if (search && search.trim()) {
      const terms = search.trim().split(/\s+/);
      query.$and = terms.map(term => {
        const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        return {
          $or: [
            { reference: rx },
            { objet: rx },
            { 'fichier.originalname': rx },
            { 'fichier.filename': rx },
            { ExpedDest: rx },
            { Expediteur: rx },
            { dateDeReception: rx },
            { dateDajout: rx },
            { annotation: rx }
          ]
        };
      });
    }
    
    console.log('Recherche historique pour:', query);
    // Exclure les documents masqués pour ce département
    query.hiddenHistoriqueByDept = { $ne: departement };

    const products = await Product.find(query);
    console.log('Documents trouvés dans l\'historique:', products.length);
    
    // Créer des entrées séparées pour l'historique
    const historiqueEntries = [];
    
    products.forEach(product => {
      // Si le document a été créé par ce département (Expediteur = departement)
      if (product.Expediteur === departement) {
        // Entrée "Interne" - quand le document a été ajouté
        historiqueEntries.push({
          ...product.toObject(),
          _id: product._id + '_interne',
          actionType: 'interne',
          actionDate: product.dateDajout,
          actionDescription: 'Document ajouté'
        });
        
        // Si le document a été affecté vers un autre département (ExpedDest !== departement)
        if (product.ExpedDest !== departement) {
          // Entrée "Envoyé" - quand le document a été affecté
          historiqueEntries.push({
            ...product.toObject(),
            _id: product._id + '_envoye',
            actionType: 'envoye',
            actionDate: product.dateDeReception, // Date de l'affectation
            actionDescription: `Document affecté vers ${product.ExpedDest}`
          });
        }
      } else {
        // Document reçu d'un autre département
        historiqueEntries.push({
          ...product.toObject(),
          _id: product._id + '_recu',
          actionType: 'recu',
          actionDate: product.dateDeReception,
          actionDescription: `Document reçu de ${product.Expediteur}`
        });
      }
    });
    
    // Trier par date d'action décroissante
    historiqueEntries.sort((a, b) => {
      const dateA = new Date(a.actionDate);
      const dateB = new Date(b.actionDate);
      return dateB - dateA;
    });
    
    if (historiqueEntries.length > 0) {
      resp.send(historiqueEntries);
    } else {
      resp.send([]);
    }
  } catch (error) {
    console.error("Error fetching historique:", error);
    resp.status(500).send({ message: "Internal server error" });
  }
});

// Masquer une entrée d'historique pour un département (sans supprimer le document)
app.put('/historique/hide/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { departement } = req.body;
    if (!departement) return res.status(400).json({ message: 'Département requis' });
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Document introuvable' });
    if (!Array.isArray(product.hiddenHistoriqueByDept)) product.hiddenHistoriqueByDept = [];
    if (!product.hiddenHistoriqueByDept.includes(departement)) {
      product.hiddenHistoriqueByDept.push(departement);
      await product.save();
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



// Route pour supprimer un produit
app.delete("/product/:id", async (req, resp) => {
  try {
    const result = await Product.deleteOne({ _id: req.params.id });
    resp.send(result);
  } catch (error) {
    resp.status(500).send(error.message);
  }
});

// Route pour obtenir les détails d'un produit pour modification
app.get("/product/:id", async (req, resp) => {
  try {
    const result = await Product.findOne({ _id: req.params.id });
    if (result) {
      resp.send(result);
    } else {
      resp.send({ result: "No record found" });
    }
  } catch (error) {
    resp.status(500).send(error.message);
  }
});

// Route pour mettre à jour un produit
app.put("/product/:id", upload.single("fichier"), async (req, resp) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return resp.status(404).send("Product not found");
    }

    if (req.file) {
      product.fichier = {
        filename: req.file.filename,
        contentType: req.file.mimetype,
      };
    }

    if (req.body.reference !== undefined) product.reference = req.body.reference;
    if (req.body.dateDeReception !== undefined) product.dateDeReception = req.body.dateDeReception;
    if (req.body.dateDajout !== undefined) product.dateDajout = req.body.dateDajout;
    if (req.body.ExpedDest !== undefined) product.ExpedDest = req.body.ExpedDest;
    if (req.body.nature !== undefined) product.nature = req.body.nature;
    if (req.body.objet !== undefined) product.objet = req.body.objet;
    if (req.body.isHandled !== undefined) product.isHandled = req.body.isHandled;

    const result = await product.save();
    resp.send(result);
  } catch (error) {
    resp.status(500).send(error.message);
  }
});



app.get("/search/:key", async (req, resp) => {
  try {
    const key = req.params.key;
    const { departement } = req.query; // Récupérer le département depuis les query params

    const base = {};
    if (departement) {
      base.Expediteur = departement; // recherche dans Table2 (documents internes du département)
    }

    const terms = key.trim().split(/\s+/);
    const andBlocks = terms.map(term => {
      const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      return {
        $or: [
          { reference: rx },
          { objet: rx },
          { 'fichier.originalname': rx },
          { 'fichier.filename': rx },
          { ExpedDest: rx },
          { Expediteur: rx },
          { dateDeReception: rx },
          { dateDajout: rx },
          { annotation: rx }
        ]
      };
    });

    const mongoQuery = { ...base };
    if (andBlocks.length > 0) mongoQuery.$and = andBlocks;

    const results = await Product.find(mongoQuery).sort({ dateDajout: -1, _id: -1 }).lean();
    resp.send(results);
  } catch (error) {
    console.error("Erreur lors de la recherche:", error);
    resp.status(500).send(error.message);
  }
});



// Route pour cloner un produit depuis Boite (sans upload de fichier)
app.post("/clone-product", async (req, res) => {
  try {
    const { reference, objet, dateDeReception, dateDajout, fichier, ExpedDest, Expediteur } = req.body;
    if (!reference || !objet || !dateDeReception || !dateDajout || !fichier) {
      return res.status(400).json({ message: "Champs manquants" });
    }
    const product = new Product({
      reference,
      objet,
      dateDeReception,
      dateDajout,
      fichier,
      ExpedDest,
      Expediteur,
      // nature, userId non transférés
    });
    const result = await product.save();
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



app.listen(5000, () => {
  console.log("Server started on port 5000");
});



