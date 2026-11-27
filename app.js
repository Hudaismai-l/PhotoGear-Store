const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();

// Setup view engine and body parser
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

// Database Connection String (with SSL bypass and authSource for local testing)
const uri = "mongodb+srv://hudaismail2007_db_user:h123321i@cluster0.ww6ot2u.mongodb.net/?tlsAllowInvalidCertificates=true&authSource=admin";
const client = new MongoClient(uri);

// 1. READ: Fetch all products and render the homepage
app.get('/', async (req, res) => {
    try {
        await client.connect();
        const database = client.db('PhotoGearStore');
        const products = database.collection('products');
        
        // Fetch all documents from the products collection
        const allProducts = await products.find({}).toArray();
        
        // Render the EJS page and pass the data
        res.render('index', { products: allProducts });
    } catch (err) {
        console.error(err);
        res.send("Error connecting to the database.");
    }
});

// 2. CREATE: Add a new product
app.post('/add-product', async (req, res) => {
    try {
        await client.connect();
        const database = client.db('PhotoGearStore');
        const products = database.collection('products');
        
        // Insert a new document into the database
        await products.insertOne({
            _id: "prod_" + Date.now(), // Generate a unique ID
            name: req.body.name,
            brand: req.body.brand,
            price: parseFloat(req.body.price),
            categoryId: "cat_cameras" 
        });
        
        res.redirect('/'); // Redirect back to homepage
    } catch (err) {
        console.error(err);
    }
});

// 3. DELETE: Remove a product by ID
app.post('/delete-product/:id', async (req, res) => {
    try {
        await client.connect();
        const database = client.db('PhotoGearStore');
        const products = database.collection('products');
        
        // Delete document based on the ID parameter
        await products.deleteOne({ _id: req.params.id });
        
        res.redirect('/'); // Redirect back to homepage
    } catch (err) {
        console.error(err);
    }
});

// 4. UPDATE: Edit an existing product
app.post('/update-product/:id', async (req, res) => {
    try {
        await client.connect();
        const database = client.db('PhotoGearStore');
        const products = database.collection('products');
        
        // Update the document
        await products.updateOne(
            { _id: req.params.id }, // Find by ID
            { $set: { 
                name: req.body.name, 
                price: parseFloat(req.body.price) 
            }} // Set new values
        );
        
        res.redirect('/'); // Redirect back to homepage
    } catch (err) {
        console.error(err);
    }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});
