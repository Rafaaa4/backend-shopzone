import express from 'express';
import { getUserCart, addItemToCart, removeItemFromCart, updateItemQuantity, clearUserCart } from '../controllers/cart.Controller.js';

const router = express.Router();

router.get('/', getUserCart);
router.post('/add', addItemToCart);
router.post('/remove', removeItemFromCart);
router.post('/update', updateItemQuantity);
router.post('/clear', clearUserCart);

export default router;
