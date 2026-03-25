import api from './api';

export interface CustomizerOption {
  _id: string;
  name: string;
  image: string;
  price: number;
  type: string;
  description?: string;
  available?: boolean;
}

export interface CustomizerCategory {
  _id: string;
  name: string;
  type: string;
  options: CustomizerOption[];
}

export interface CustomTerrariumConfig {
  glass: string;
  grass: string;
  ground: string;
  smallPlant1: string;
  smallPlant2: string;
  smallPlant3: string;
  largePlant: string;
  rocks: string;
}

// Description: Get customizer categories and options
// Endpoint: GET /api/customizer/options
// Request: {}
// Response: { success: boolean, data: { categories: CustomizerCategory[] } }
export const getCustomizerOptions = async () => {
  try {
    console.log('customizer.ts: Making actual API call to GET /api/customizer/options');
    const response = await api.get('/api/customizer/options');
    console.log('customizer.ts: getCustomizerOptions API response:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('customizer.ts: Error in getCustomizerOptions:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Calculate price for custom terrarium
// Endpoint: POST /api/customizer/calculate-price
// Request: { config: CustomTerrariumConfig }
// Response: { success: boolean, data: { totalPrice: number, breakdown: { [key: string]: number } } }
export const calculateCustomPrice = async (config: CustomTerrariumConfig) => {
  try {
    console.log('customizer.ts: Making actual API call to POST /api/customizer/calculate-price with config:', config);
    const response = await api.post('/api/customizer/calculate-price', { config });
    console.log('customizer.ts: calculateCustomPrice API response:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('customizer.ts: Error in calculateCustomPrice:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Add custom terrarium to cart
// Endpoint: POST /api/customizer/add-to-cart
// Request: { config: CustomTerrariumConfig, quantity: number }
// Response: { success: boolean, cart: Cart, customProduct: CustomProduct, message: string }
export const addCustomTerrariumToCart = async (config: CustomTerrariumConfig, quantity: number = 1) => {
  try {
    console.log('customizer.ts: Making actual API call to POST /api/customizer/add-to-cart with config:', config, 'quantity:', quantity);
    const response = await api.post('/api/customizer/add-to-cart', { config, quantity });
    console.log('customizer.ts: addCustomTerrariumToCart API response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('customizer.ts: Error in addCustomTerrariumToCart:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Save custom terrarium design
// Endpoint: POST /api/customizer/save-design
// Request: { config: CustomTerrariumConfig, name: string }
// Response: { designId: string, message: string }
export const saveCustomDesign = (data: { config: CustomTerrariumConfig; name: string }) => {
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      const designId = `design-${Date.now()}`;
      const savedDesigns = JSON.parse(localStorage.getItem('savedDesigns') || '[]');
      savedDesigns.push({
        _id: designId,
        name: data.name,
        config: data.config,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('savedDesigns', JSON.stringify(savedDesigns));

      resolve({
        designId,
        message: 'Design saved successfully'
      });
    }, 300);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/customizer/save-design', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Admin API functions for managing customizer options

// Description: Get all customizer options for admin management
// Endpoint: GET /api/customizer/admin/options
// Request: {}
// Response: { success: boolean, data: { options: CustomizerOption[] } }
export const getCustomizerOptionsAdmin = async () => {
  try {
    console.log('customizer.ts: Making actual API call to GET /api/customizer/admin/options');
    const response = await api.get('/api/customizer/admin/options');
    console.log('customizer.ts: getCustomizerOptionsAdmin API response:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('customizer.ts: Error in getCustomizerOptionsAdmin:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create new customizer option
// Endpoint: POST /api/customizer/admin/options
// Request: FormData with { name: string, type: string, price: number, description: string, available: boolean, image: File }
// Response: { success: boolean, data: { option: CustomizerOption }, message: string }
export const createCustomizerOption = async (optionData: FormData) => {
  try {
    console.log('customizer.ts: Making actual API call to POST /api/customizer/admin/options');
    console.log('customizer.ts: FormData contents:');
    for (let [key, value] of optionData.entries()) {
      if (value instanceof File) {
        console.log(`customizer.ts: ${key}: File(${value.name}, ${value.size} bytes)`);
      } else {
        console.log(`customizer.ts: ${key}: ${value}`);
      }
    }
    const response = await api.post('/api/customizer/admin/options', optionData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('customizer.ts: createCustomizerOption API response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('customizer.ts: Error in createCustomizerOption:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update customizer option
// Endpoint: PUT /api/customizer/admin/options/:id
// Request: FormData with { name: string, type: string, price: number, description: string, available: boolean, image?: File }
// Response: { success: boolean, data: { option: CustomizerOption }, message: string }
export const updateCustomizerOption = async (id: string, optionData: FormData) => {
  try {
    console.log('customizer.ts: Making actual API call to PUT /api/customizer/admin/options/' + id);
    console.log('customizer.ts: FormData contents for update:');
    for (let [key, value] of optionData.entries()) {
      if (value instanceof File) {
        console.log(`customizer.ts: ${key}: File(${value.name}, ${value.size} bytes)`);
      } else {
        console.log(`customizer.ts: ${key}: ${value}`);
      }
    }
    const response = await api.put(`/api/customizer/admin/options/${id}`, optionData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('customizer.ts: updateCustomizerOption API response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('customizer.ts: Error in updateCustomizerOption:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete customizer option
// Endpoint: DELETE /api/customizer/admin/options/:id
// Request: {}
// Response: { success: boolean, data: { message: string }, message: string }
export const deleteCustomizerOption = async (id: string) => {
  try {
    console.log('customizer.ts: Making actual API call to DELETE /api/customizer/admin/options/' + id);
    const response = await api.delete(`/api/customizer/admin/options/${id}`);
    console.log('customizer.ts: deleteCustomizerOption API response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('customizer.ts: Error in deleteCustomizerOption:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Helper function to check if a component is required
export const isComponentRequired = (componentType: string): boolean => {
  return ['glass', 'grass', 'ground'].includes(componentType);
};

// Helper function to get display text for empty selection
export const getEmptySelectionText = (componentType: string): string => {
  const texts = {
    smallPlant1: 'No Small Plant 1',
    smallPlant2: 'No Small Plant 2',
    smallPlant3: 'No Small Plant 3',
    largePlant: 'No Large Plant',
    rocks: 'No Rocks'
  };
  return texts[componentType as keyof typeof texts] || 'None Selected';
};