// In-memory cart storage (in production, use a database)
export const carts = new Map();

export const getCart = (email) => {
  if (!carts.has(email)) {
    carts.set(email, []);
  }
  return carts.get(email);
};

export const addToCart = (email, product, quantity = 1) => {
  const cart = getCart(email);
  const existingItem = cart.find(item => item.productId === product.id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity
    });
  }
  
  return cart;
};

export const removeFromCart = (email, productId) => {
  const cart = getCart(email);
  const index = cart.findIndex(item => item.productId === productId);
  
  if (index !== -1) {
    cart.splice(index, 1);
  }
  
  return cart;
};

export const clearCart = (email) => {
  carts.set(email, []);
  return [];
};

export const updateCartQuantity = (email, productId, quantity) => {
  const cart = getCart(email);
  const item = cart.find(item => item.productId === productId);
  
  if (item) {
    if (quantity <= 0) {
      const index = cart.indexOf(item);
      cart.splice(index, 1);
    } else {
      item.quantity = quantity;
    }
  }
  
  return cart;
};
