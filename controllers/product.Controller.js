import { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../database.js';

// Get all products
export const getProducts = async (req, res) => {
  try {
    const products = await getAllProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single product
export const getProductByIdController = async (req, res) => {
  try {
    const product = await getProductById(parseInt(req.params.id));
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add new product (admin)
export const addProduct = async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    
    if (!name || !price) {
      return res.status(400).json({ message: 'Name and price are required' });
    }

    const product = await createProduct(
      name, 
      description || '', 
      parseFloat(price), 
      image || '', 
      category || 'General',
      parseInt(stock) || 0
    );
    
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update product (admin)
export const updateProductController = async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    const id = parseInt(req.params.id);
    
    const existingProduct = await getProductById(id);
    if (!existingProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = await updateProduct(
      id,
      name || existingProduct.name,
      description || existingProduct.description,
      price ? parseFloat(price) : existingProduct.price,
      image || existingProduct.image,
      category || existingProduct.category,
      stock ? parseInt(stock) : existingProduct.stock
    );
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete product (admin)
export const deleteProductController = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existingProduct = await getProductById(id);
    
    if (!existingProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    await deleteProduct(id);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
