const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017';
const dbName = 'register';
const collectionName = 'products';

async function main() {
  const client = new MongoClient(uri, { useUnifiedTopology: true });
  try {
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection(collectionName);
    // Met à jour tous les courriers de Boite (ExpedDest != Expediteur)
    const result = await collection.updateMany(
      {
        $expr: { $ne: ["$ExpedDest", "$Expediteur"] }
      },
      { $set: { isNew: true } }
    );
    console.log(`Documents modifiés : ${result.modifiedCount}`);
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main(); 