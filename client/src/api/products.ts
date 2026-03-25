import api from './api';

export interface Product {
  _id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  size: string;
  type: string;
  plantTypes: string[];
  difficulty: string;
  inStock: boolean;
  featured: boolean;
  rating: number;
  reviews: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

// Description: Get all products with optional filters
// Endpoint: GET /api/products
// Request: { filters?: { priceRange?: [number, number], size?: string, type?: string, difficulty?: string, search?: string, plantTypes?: string[] }, sort?: string, page?: number, limit?: number }
// Response: { success: boolean, data: { products: Product[], total: number, page: number, totalPages: number } }
export const getProducts = async (params?: any) => {
  try {
    const queryParams = new URLSearchParams();
    
    if (params?.filters) {
      const { priceRange, size, type, difficulty, search, plantTypes } = params.filters;
      
      if (priceRange) {
        queryParams.append('priceRange', JSON.stringify(priceRange));
      }
      if (size && size !== 'all-sizes') {
        queryParams.append('size', size);
      }
      if (type) {
        queryParams.append('type', type);
      }
      if (difficulty) {
        queryParams.append('difficulty', difficulty);
      }
      if (search) {
        queryParams.append('search', search);
      }
      if (plantTypes && plantTypes.length > 0) {
        plantTypes.forEach((plantType: string) => {
          queryParams.append('plantTypes', plantType);
        });
      }
    }
    
    if (params?.sort) {
      queryParams.append('sort', params.sort);
    }
    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/api/products${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await api.get(url);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get featured products for homepage
// Endpoint: GET /api/products/featured
// Request: {}
// Response: { success: boolean, data: { products: Product[] } }
export const getFeaturedProducts = async () => {
  try {
    const response = await api.get('/api/products/featured');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get product by ID
// Endpoint: GET /api/products/:id
// Request: { id: string }
// Response: { success: boolean, data: { product: Product } }
export const getProductById = async (id: string) => {
  try {
    const response = await api.get(`/api/products/${id}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new product with image upload
// Endpoint: POST /api/products
// Request: FormData with product fields and image file
// Response: { success: boolean, data: { product: Product }, message: string }
export const createProduct = async (productData: any, imageFile: File) => {
  console.log('createProduct API function called');
  console.log('productData:', productData);
  console.log('imageFile:', imageFile);

  try {
    const formData = new FormData();
    console.log('Creating FormData object');

    // Append all product fields to FormData
    Object.keys(productData).forEach(key => {
      console.log(`Appending ${key}:`, productData[key]);
      if (key === 'plantTypes' && Array.isArray(productData[key])) {
        productData[key].forEach((plantType: string) => {
          formData.append('plantTypes', plantType);
        });
      } else {
        formData.append(key, productData[key]);
      }
    });

    // Append image file
    console.log('Appending image file:', imageFile.name);
    formData.append('image', imageFile);

    console.log('FormData entries:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }

    console.log('Making API request to /api/products');
    const response = await api.post('/api/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('API response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error in createProduct API:', error);
    console.error('Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update an existing product
// Endpoint: PUT /api/products/:id
// Request: FormData with updated product fields and optional new image file
// Response: { success: boolean, data: { product: Product }, message: string }
export const updateProduct = async (id: string, productData: any, imageFile?: File) => {
  try {
    const formData = new FormData();
    
    // Append all product fields to FormData
    Object.keys(productData).forEach(key => {
      if (key === 'plantTypes' && Array.isArray(productData[key])) {
        productData[key].forEach((plantType: string) => {
          formData.append('plantTypes', plantType);
        });
      } else {
        formData.append(key, productData[key]);
      }
    });
    
    // Append image file if provided
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    const response = await api.put(`/api/products/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a product by ID
// Endpoint: DELETE /api/products/:id
// Request: { id: string }
// Response: { success: boolean, data: { message: string }, message: string }
export const deleteProduct = async (id: string) => {
  try {
    const response = await api.delete(`/api/products/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};