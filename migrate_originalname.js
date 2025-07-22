const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017';
const dbName = 'register';
const collectionName = 'products';

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection(collectionName);
    const courriers = await collection.find({
      'fichier.filename': { $exists: true },
      $or: [
        { 'fichier.originalname': { $exists: false } },
        { 'fichier.originalname': null },
        { 'fichier.originalname': '' }
      ]
    }).toArray();
    let count = 0;
    for (const courrier of courriers) {
      const filename = courrier.fichier.filename;
      if (filename && filename.includes('-')) {
        const originalname = filename.split('-').slice(1).join('-');
        await collection.updateOne(
          { _id: courrier._id },
          { $set: { 'fichier.originalname': originalname } }
        );
        count++;
      }
    }
    console.log(`Documents mis à jour : ${count}`);
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main(); 