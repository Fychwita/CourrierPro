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
  if (req.body.password && req.body.identifiant && req.body.fonction) {
    let user = await User.findOne({
      identifiant: req.body.identifiant,
      password: req.body.password,
      fonction: req.body.fonction
    }).select("-password");

    if (user) {
      resp.send(user);
    } else {
      resp.send({ result: "no User found" });
    }
  } else {
    resp.send({ result: "no User found" });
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
    // Mettre à jour la date de réception à la date actuelle
    const currentDate = new Date().toISOString().split('T')[0];
    
    const updated = await Product.findByIdAndUpdate(
      id,
      { 
        ExpedDest: departement, 
        isNew: true,
        dateDeReception: currentDate, // Mettre à jour la date de réception
        annotation: annotation // Ajouter l'annotation
      }, // Expediteur n'est pas modifié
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
    
    let query = {
      ExpedDest: departement,
      Expediteur: { $ne: departement }
    };
    
    // Ajouter la recherche si un terme de recherche est fourni
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$and = [
        {
          $or: [
            { reference: searchRegex },                    // Référence
            { objet: searchRegex },                        // Objet
            { 'fichier.originalname': searchRegex },       // Nom du fichier
            { 'fichier.filename': searchRegex },           // Nom du fichier (fallback)
            { ExpedDest: searchRegex },                    // Département destinataire
            { Expediteur: searchRegex },                   // Département expéditeur
            { dateDeReception: searchRegex },              // Date de réception
            { dateDajout: searchRegex },                   // Date d'ajout
            { annotation: searchRegex }                    // Annotation
          ]
        }
      ];
    }
    
    const products = await Product.find(query);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ******************************************


// Route pour obtenir un fichier PDF pour un autre type de produit
// app.get("/products1/:productId/pdf", async (req, resp) => { // SUPPRESSION DES ROUTES ET REFERENCES LIEES A PRODUCT1 ET PRODUCT2
//   try {
//     const product1 = await Product1.findById(req.params.productId);
//     if (!product1) {
//       return resp.status(404).send("Product not found");
//     }

//     const filePath = path.join(uploadDir, product1.fichier.filename);
//     if (product1.fichier.contentType !== "application/pdf") {
//       return resp.status(400).send("File is not a PDF");
//     }

//     if (!fs.existsSync(filePath)) {
//       return resp.status(404).send("File not found");
//     }

//     resp.setHeader("Content-Type", "application/pdf");
//     resp.sendFile(filePath);
//   } catch (error) {
//     console.error("Error fetching product:", error);
//     resp.status(500).send("Internal server error");
//   }
// });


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
    
    // Ajouter la recherche si un terme de recherche est fourni
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$and = [
        {
          $or: [
            { reference: searchRegex },                    // Référence
            { objet: searchRegex },                        // Objet
            { 'fichier.originalname': searchRegex },       // Nom du fichier
            { 'fichier.filename': searchRegex },           // Nom du fichier (fallback)
            { ExpedDest: searchRegex },                    // Département destinataire
            { Expediteur: searchRegex },                   // Département expéditeur
            { dateDeReception: searchRegex },              // Date de réception
            { dateDajout: searchRegex },                   // Date d'ajout
            { annotation: searchRegex }                    // Annotation
          ]
        }
      ];
    }
    
    console.log('Recherche historique pour:', query);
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

// Route pour obtenir tous les autres types de produits
// app.get("/products1", async (req, resp) => { // SUPPRESSION DES ROUTES ET REFERENCES LIEES A PRODUCT1 ET PRODUCT2
//   try {
//     const { departement } = req.query;
//     let query = {};
//     if (departement) {
//       query.ExpedDest = departement;
//     }
//     const products1 = await Product1.find(query);
//     if (products1.length > 0) {
//       resp.send(products1);
//     } else {
//       resp.status(404).send({ message: "No products found" });
//     }
//   } catch (error) {
//     console.error("Error fetching products:", error);
//     resp.status(500).send({ message: "Internal server error" });
//   }
// });

// Route pour supprimer un produit
app.delete("/product/:id", async (req, resp) => {
  try {
    const result = await Product.deleteOne({ _id: req.params.id });
    resp.send(result);
  } catch (error) {
    resp.status(500).send(error.message);
  }
});

// Route pour supprimer un autre type de produit
// app.delete("/product1/:id", async (req, resp) => { // SUPPRESSION DES ROUTES ET REFERENCES LIEES A PRODUCT1 ET PRODUCT2
//   try {
//     const result = await Product1.deleteOne({ _id: req.params.id });
//     resp.send(result);
//   } catch (error) {
//     resp.status(500).send(error.message);
//   }
// });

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

    product.reference = req.body.reference;
    product.dateDeReception = req.body.dateDeReception;
    product.dateDajout = req.body.dateDajout;
    product.ExpedDest = req.body.ExpedDest;
    product.nature = req.body.nature;
    product.objet = req.body.objet;

    const result = await product.save();
    resp.send(result);
  } catch (error) {
    resp.status(500).send(error.message);
  }
});

// Route pour obtenir les détails d'un autre produit pour modification
// app.get("/product1/:id", async (req, resp) => { // SUPPRESSION DES ROUTES ET REFERENCES LIEES A PRODUCT1 ET PRODUCT2
//   try {
//     const result = await Product1.findOne({ _id: req.params.id });
//     if (result) {
//       resp.send(result);
//     } else {
//       resp.send({ result: "No record found" });
//     }
//   } catch (error) {
//     resp.status(500).send(error.message);
//   }
// });
// Route pour mettre à jour un autre produit
// app.put("/product1/:id", upload.single("fichier"), async (req, resp) => { // SUPPRESSION DES ROUTES ET REFERENCES LIEES A PRODUCT1 ET PRODUCT2
//   try {
//     const product1 = await Product1.findById(req.params.id);
//     if (!product1) {
//       return resp.status(404).send("Product not found");
//     }

//     if (req.file) {
//       product1.fichier = {
//         filename: req.file.filename,
//         contentType: req.file.mimetype,
//       };
//     }

//     product1.reference = req.body.reference;
//     product1.dateDeReception = req.body.dateDeReception;
//     product1.dateDajout = req.body.dateDajout;
//     product1.ExpedDest = req.body.ExpedDest;
//     product1.nature = req.body.nature;
//     product1.objet = req.body.objet;

//     const result = await product1.save();
//     resp.send(result);
//   } catch (error) {
//     resp.status(500).send(error.message);
//   }
// });

app.get("/search/:key", async (req, resp) => {
  try {
    const key = req.params.key.toLowerCase();
    const { departement } = req.query; // Récupérer le département depuis les query params
    
    // Construire la requête de base
    let query = {};
    if (departement) {
      // Filtrer par département (Expediteur)
      query.Expediteur = departement;
    }
    
    // Récupérer les produits avec le filtre de département
    const products = await Product.find(query);
    
    // Recherche fuzzy sur les produits filtrés
    const fuzzy = key.split('').join('.*');
    const regex = new RegExp(fuzzy, 'i');
    const simpleRegex = new RegExp(key, 'i');
    
    const filtered = products.filter(item => {
      // Recherche dans tous les champs demandés
      const searchFields = [
        item.reference,                    // Référence
        item.objet,                        // Objet
        item.fichier?.originalname,        // Nom du fichier
        item.fichier?.filename,            // Nom du fichier (fallback)
        item.ExpedDest,                    // Département destinataire
        item.Expediteur,                   // Département expéditeur
        item.dateDeReception,              // Date de réception
        item.dateDajout,                   // Date d'ajout
        item.annotation                    // Annotation
      ];
      
      // Vérifier si la recherche correspond à l'un des champs
      return searchFields.some(field => {
        if (!field) return false;
        const fieldStr = field.toString();
        return regex.test(fieldStr) || simpleRegex.test(fieldStr);
      });
    });

    console.log(`Recherche pour "${key}" dans département "${departement}": ${filtered.length} résultats`);
    resp.send(filtered);
  } catch (error) {
    console.error("Erreur lors de la recherche:", error);
    resp.status(500).send(error.message);
  }
});

// Route pour rechercher d'autres types de produits
// app.get("/search1/:key", async (req, resp) => { // SUPPRESSION DES ROUTES ET REFERENCES LIEES A PRODUCT1 ET PRODUCT2
//   try {
//     const result = await Product1.find({
//       $or: [
//         {
//           reference: { $regex: req.params.key },
//         },
//         {
//           dateDeReception: { $regex: req.params.key },
//         },
//         {
//           dateDajout: { $regex: req.params.key },
//         },
//         {
//           ExpedDest: { $regex: req.params.key },
//         },
//         {
//           objet: { $regex: req.params.key },
//         },
//       ],
//     });
//     resp.send(result);
//   } catch (error) {
//     resp.status(500).send(error.message);
//   }
// });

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



