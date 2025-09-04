const mongoose = require("mongoose");
require("../DB/config");
const Product = require("../DB/Products");

async function main() {
  try {
    const res = await Product.updateMany({ isHandled: true }, { $set: { isHandled: false } });
    console.log(`Documents réinitialisés (isHandled=false): ${res.modifiedCount || 0}`);
  } catch (e) {
    console.error("Erreur:", e);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

main();


