import { z } from 'zod';

export const products = [
  {
    id: 1,
    name: 'Wireless Headphones',
    description: 'Premium noise-cancelling wireless headphones',
    price: 199.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    category: 'Electronics',
    stock: 50
  },
  {
    id: 2,
    name: 'Smart Watch',
    description: 'Fitness tracker with heart rate monitor',
    price: 299.99,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    category: 'Electronics',
    stock: 30
  },
  {
    id: 3,
    name: 'Running Shoes',
    description: 'Comfortable athletic shoes for running',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    category: 'Sports',
    stock: 100
  },
  {
    id: 4,
    name: 'Laptop Backpack',
    description: 'Waterproof backpack for laptops up to 15 inches',
    price: 59.99,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    category: 'Accessories',
    stock: 75
  },
  {
    id: 5,
    name: 'Bluetooth Speaker',
    description: 'Portable speaker with 20-hour battery life',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
    category: 'Electronics',
    stock: 60
  },
  {
    id: 6,
    name: 'Sunglasses',
    description: 'UV protection polarized sunglasses',
    price: 149.99,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400',
    category: 'Accessories',
    stock: 45
  }
];

export const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  image: z.string().url().optional(),
  category: z.string().min(1),
  stock: z.number().int().positive().optional()
});

export const cartSchema = z.object({
  productId: z.number(),
  quantity: z.number().int().positive()
});
