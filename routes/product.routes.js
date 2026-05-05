import express from 'express';
import { getProducts, getProductByIdController, addProduct, updateProductController, deleteProductController } from '../controllers/product.Controller.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductByIdController);
router.post('/', addProduct);
router.put('/:id', updateProductController);
router.delete('/:id', deleteProductController);

export default router;
