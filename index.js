const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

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
    const userCollection = db.collection('user')

    app.get('/', (req, res) => {
      res.send('Hello World!');
    });

    // Example route
    app.get('/products', async (req, res) => {
      const searchText = req.query.search || ''
      const category = req.query.category
      let query = {}
      query.$or = [

        {name:{$regex:searchText ,$options: 'i'}},
        {category:{$regex:category}}
        
      ]
      const products = await productsCollection.find(query).toArray();
      res.send(products);
    });
    app.get('/products/:id', async (req, res) => {
      const {id}=req.params
      const products = await productsCollection.findOne({_id:new ObjectId(id)});
      res.send(products);
    });
    
    // all user 

    app.get('/all/user', async (req, res) => {
      const users = await userCollection.find().toArray()
      res.send(users)
    })

    // Post Product 

    app.post('/post/product', async (req, res) => {
      const product = req.body
      const result = await productsCollection.insertOne(product)
      res.send(result)
    })

    // Delete Product

    app.delete('/delete/product/:id', async (req, res) => {
      const { id } = req.params
      const result = await productsCollection.deleteOne({ _id: new ObjectId(id) })
      res.send(result)
    })

    app.patch('/patch/product/:id', async (req, res) => {
      const { id } = req.params
      const productData = req.body
      const result = await productsCollection.updateOne(
        {

          _id: new ObjectId(id),

        },
        {
          $set:productData,
        }
      )
      res.send(result)
    })

    app.patch('/patch/feature/:id',async(req,res)=>{
      const {id}=req.params
      const updateFeature = req.body
      console.log(id,updateFeature);
      const result = await productsCollection.updateOne(
        {
          _id:new ObjectId(id)
        },
        {
          $set:updateFeature
        }
      )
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