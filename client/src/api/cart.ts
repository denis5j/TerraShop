import api from './api';
import { Product } from './products';

export interface CartItem {
  _id: string;
  product: Product;
  quantity: number;
}

export interface Cart {
  _id: string;
  items: CartItem[];
  total: number;
  itemCount: number;
}

// Description: Get user's cart
// Endpoint: GET /api/cart
// Request: {}
// Response: { success: boolean, cart: Cart }
export const getCart = async () => {
  console.log('cart.ts: getCart called');
  
  try {
    console.log('cart.ts: Making actual API call to GET /api/cart');
    const response = await api.get('/api/cart');
    console.log('cart.ts: getCart API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('cart.ts: Error in getCart API call:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Add item to cart
// Endpoint: POST /api/cart/add
// Request: { productId: string, quantity: number }
// Response: { success: boolean, cart: Cart, message: string }
export const addToCart = async (data: { productId: string; quantity: number }) => {
  console.log('cart.ts: addToCart called with data:', data);
  
  try {
    console.log('cart.ts: Making actual API call to POST /api/cart/add');
    const response = await api.post('/api/cart/add', data);
    console.log('cart.ts: addToCart API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('cart.ts: Error in addToCart API call:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update cart item quantity
// Endpoint: PUT /api/cart/update
// Request: { itemId: string, quantity: number }
// Response: { success: boolean, cart: Cart, message: string }
export const updateCartItem = async (data: { itemId: string; quantity: number }) => {
  console.log('cart.ts: updateCartItem called with data:', data);
  
  try {
    console.log('cart.ts: Making actual API call to PUT /api/cart/update');
    const response = await api.put('/api/cart/update', data);
    console.log('cart.ts: updateCartItem API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('cart.ts: Error in updateCartItem API call:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Remove item from cart
// Endpoint: DELETE /api/cart/remove/:itemId
// Request: { itemId: string }
// Response: { success: boolean, cart: Cart, message: string }
export const removeFromCart = async (itemId: string) => {
  console.log('cart.ts: removeFromCart called with itemId:', itemId);
  
  try {
    console.log('cart.ts: Making actual API call to DELETE /api/cart/remove/' + itemId);
    const response = await api.delete(`/api/cart/remove/${itemId}`);
    console.log('cart.ts: removeFromCart API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('cart.ts: Error in removeFromCart API call:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};