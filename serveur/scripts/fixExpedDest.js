// Script Node.js pour harmoniser ExpedDest et Expediteur
const mongoose = require("mongoose");
const Product = require("../DB/Products");

async function main() {
  await mongoose.connect("mongodb://localhost:27017/register");
  const produits = await Product.find({});
  let count = 0;
  for (const doc of produits) {
    if (doc.ExpedDest !== doc.Expediteur) {
      await Product.updateOne(
        { _id: doc._id },
        { $set: { ExpedDest: doc.Expediteur } }
      );
      count++;
    }
  }
  console.log(`Correction terminée. ${count} documents modifiés.`);
  await mongoose.disconnect();
}

main().catch(e => { console.error(e); process.exit(1); }); 