const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017'; // adapte si besoin
const dbName = 'register';
const collectionName = 'products';

async function main() {
  const client = new MongoClient(uri, { useUnifiedTopology: true });
  try {
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection(collectionName);
    const courriers = await collection.find({ ExpedDest: 'Ressources Humaines' }).toArray();
    courriers.forEach(courrier => {
      console.log({
        reference: courrier.reference,
        filename: courrier.fichier?.filename,
        originalname: courrier.fichier?.originalname
      });
    });
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main(); 