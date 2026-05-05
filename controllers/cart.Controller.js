import { products } from '../model/product.model.js';
import { getCart, addToCart, removeFromCart, clearCart, updateCartQuantity } from '../model/cart.model.js';

// Get user's cart
export const getUserCart = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    const cart = getCart(email);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ cart, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add item to cart
export const addItemToCart = async (req, res) => {
  try {
    const { email, productId, quantity = 1 } = req.body;
    
    if (!email || !productId) {
      return res.status(400).json({ message: 'Email and productId are required' });
    }
    
    const product = products.find(p => p.id === parseInt(productId));
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    const cart = addToCart(email, product, quantity);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ cart, total, message: 'Item added to cart' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove item from cart
export const removeItemFromCart = async (req, res) => {
  try {
    const { email, productId } = req.body;
    
    if (!email || !productId) {
      return res.status(400).json({ message: 'Email and productId are required' });
    }
    
    const cart = removeFromCart(email, parseInt(productId));
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ cart, total, message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update cart item quantity
export const updateItemQuantity = async (req, res) => {
  try {
    const { email, productId, quantity } = req.body;
    
    if (!email || !productId || quantity === undefined) {
      return res.status(400).json({ message: 'Email, productId, and quantity are required' });
    }
    
    const cart = updateCartQuantity(email, parseInt(productId), quantity);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ cart, total, message: 'Cart updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Clear cart
export const clearUserCart = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    clearCart(email);
    res.json({ cart: [], total: 0, message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
