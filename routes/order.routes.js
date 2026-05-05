import express from 'express';
import { createNewOrder, getOrders, getUserOrdersController, updateOrderStatusController } from '../controllers/order.Controller.js';

const router = express.Router();

router.post('/', createNewOrder);
router.get('/', getOrders);
router.get('/user/:userId', getUserOrdersController);
router.put('/:orderId/status', updateOrderStatusController);

export default router;
