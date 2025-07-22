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
    // Remplace 'LOGISTIQUE' par le département que tu veux tester
    const departement = 'LOGISTIQUE';
    const courriers = await collection.find({
      ExpedDest: departement,
      Expediteur: { $ne: departement }
    }).toArray();
    courriers.forEach(courrier => {
      console.log({
        reference: courrier.reference,
        ExpedDest: courrier.ExpedDest,
        Expediteur: courrier.Expediteur,
        isNew: courrier.isNew
      });
    });
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main(); 