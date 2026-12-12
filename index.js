const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion } = require('mongodb');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    await client.db('admin').command({ ping: 1 });
    console.log('You successfully connected to MongoDB!');

    const db = client.db('Al-Habib-Jewellers');
    const productsCollection = db.collection('products');

    app.get('/', (req, res) => {
      res.send('Hello World!');
    });

    // Example route
    app.get('/products', async (req, res) => {
      const products = await productsCollection.find().toArray();
      res.send(products);
    });
    app.get('/featureProudts',async(req,res)=>{
      const products= await productsCollection.find().limit(4)
      const result = await products.toArray()
      res.send(result)
    })

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (err) {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  }
}

run();

process.on('SIGINT', async () => {
//   await client.close();
  process.exit(0);
});