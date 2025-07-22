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
    const result = await collection.updateMany(
      {
        ExpedDest: 'Ressources Humaines',
        isNew: { $exists: false }
      },
      { $set: { isNew: false } }
    );
    console.log(`Documents modifiés : ${result.modifiedCount}`);
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main(); 