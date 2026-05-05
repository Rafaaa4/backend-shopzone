import { createOrder, getUserOrders, getOrderItems, getAllOrders, updateOrderStatus } from '../database.js';


// Create new order
export const createNewOrder = async (req, res) => {
  try {
    const { userId, customerName, phone, address, items, total } = req.body;
    
    if (!userId || !customerName || !phone || !address || !items || items.length === 0) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const order = await createOrder(userId, customerName, phone, address, total, items);
    
    res.status(201).json({ 
      message: "Order placed successfully!",
      order 
    });
  } catch (error) {
    console.error('Order error:', error);
    res.status(500).json({ message: "Server error" });
  }
};


// Get all orders (admin)
export const getOrders = async (req, res) => {
  try {
    const orders = await getAllOrders();
    
    // Get order items for each order
    for (let order of orders) {
      order.items = await getOrderItems(order.id);
    }
    
    res.status(200).json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: "Server error" });
  }
};


// Get user's orders
export const getUserOrdersController = async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const orders = await getUserOrders(parseInt(userId));
    
    // Get order items for each order
    for (let order of orders) {
      order.items = await getOrderItems(order.id);
    }
    
    res.status(200).json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: "Server error" });
  }
};


// Update order status (admin)
export const updateOrderStatusController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    
    if (!orderId || !status) {
      return res.status(400).json({ message: "Order ID and status are required" });
    }

    const validStatuses = ['pending', 'confirmed', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    await updateOrderStatus(parseInt(orderId), status);
    
    res.status(200).json({ 
      message: "Order status updated successfully",
      orderId: parseInt(orderId),
      status 
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: "Server error" });
  }
};
