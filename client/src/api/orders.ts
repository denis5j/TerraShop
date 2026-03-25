import api from './api';

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
}

export interface OrderItem {
  _id: string;
  product: string;
  productModel: string;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  status: string;
  paymentStatus: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Description: Create a new order from cart
// Endpoint: POST /api/orders
// Request: { shippingAddress: ShippingAddress, notes?: string }
// Response: { success: boolean, data: { order: Order }, message: string }
export const createOrder = async (data: { shippingAddress: ShippingAddress; notes?: string }) => {
  try {
    const response = await api.post('/api/orders', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get user's order history
// Endpoint: GET /api/orders
// Request: { page?: number, limit?: number }
// Response: { success: boolean, data: { orders: Order[], total: number, page: number, totalPages: number } }
export const getOrders = async (params?: { page?: number; limit?: number }) => {
  try {
    const queryParams = new URLSearchParams();
    
    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }

    const url = `/api/orders${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await api.get(url);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get specific order by ID
// Endpoint: GET /api/orders/:orderId
// Request: { orderId: string }
// Response: { success: boolean, data: { order: Order } }
export const getOrderById = async (orderId: string) => {
  try {
    const response = await api.get(`/api/orders/${orderId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};