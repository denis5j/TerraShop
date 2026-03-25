const Product = require('../models/Product');
const { deleteFile } = require('../utils/imageUpload');
const path = require('path');

class ProductService {
  // Create a new product
  async createProduct(productData, imageFile) {
    console.log('ProductService.createProduct called');
    console.log('productData received:', productData);
    console.log('imageFile received:', imageFile);

    // Add specific logging for the featured field
    console.log('Raw featured value:', productData.featured);
    console.log('Featured value type:', typeof productData.featured);

    try {
      console.log('Creating new product:', productData.name);

      if (!imageFile) {
        console.log('No image file provided');
        throw new Error('Product image is required');
      }

      // Create image URL
      const imageUrl = `/uploads/products/${imageFile.filename}`;
      console.log('Generated image URL:', imageUrl);

      // Fix the featured field processing
      const featuredValue = productData.featured === 'true' || productData.featured === true || productData.featured === 'on';
      console.log('Processed featured value:', featuredValue);

      const productToSave = {
        ...productData,
        image: imageUrl,
        price: parseFloat(productData.price),
        plantTypes: Array.isArray(productData.plantTypes) ? productData.plantTypes : [productData.plantTypes].filter(Boolean),
        featured: featuredValue,
        inStock: productData.inStock !== 'false' && productData.inStock !== false
      };

      console.log('Product object to save:', productToSave);
      console.log('Featured field in product to save:', productToSave.featured);

      const product = new Product(productToSave);
      console.log('Product model instance created');

      const savedProduct = await product.save();
      console.log('Product saved successfully:', savedProduct._id);
      console.log('Saved product featured field:', savedProduct.featured);

      return savedProduct;
    } catch (error) {
      console.error('Error creating product:', error);

      // Delete uploaded file if product creation fails
      if (imageFile) {
        console.log('Deleting uploaded file due to error');
        const filePath = path.join(__dirname, '../uploads/products', imageFile.filename);
        deleteFile(filePath);
      }

      throw error;
    }
  }

  // Get all products with optional filtering and sorting
  async getProducts(filters = {}, sort = '', page = 1, limit = 12) {
    try {
      console.log('Fetching products with filters:', filters);

      const query = {};

      // Apply filters
      if (filters.priceRange && filters.priceRange.length === 2) {
        query.price = { $gte: filters.priceRange[0], $lte: filters.priceRange[1] };
      }

      if (filters.size) {
        query.size = filters.size;
      }

      if (filters.type) {
        query.type = filters.type;
      }

      if (filters.difficulty) {
        query.difficulty = filters.difficulty;
      }

      if (filters.search) {
        query.$or = [
          { name: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } }
        ];
      }

      if (filters.plantTypes && filters.plantTypes.length > 0) {
        query.plantTypes = { $in: filters.plantTypes };
      }

      // Build sort object
      let sortObj = {};
      switch (sort) {
        case 'price-low':
          sortObj = { price: 1 };
          break;
        case 'price-high':
          sortObj = { price: -1 };
          break;
        case 'name':
          sortObj = { name: 1 };
          break;
        case 'rating':
          sortObj = { rating: -1 };
          break;
        default:
          sortObj = { createdAt: -1 };
      }

      const skip = (page - 1) * limit;

      const [products, total] = await Promise.all([
        Product.find(query).sort(sortObj).skip(skip).limit(limit),
        Product.countDocuments(query)
      ]);

      console.log(`Found ${products.length} products out of ${total} total`);

      return {
        products,
        total,
        page,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }

  // Get featured products only
  async getFeaturedProducts() {
    try {
      console.log('Fetching featured products');

      const products = await Product.find({ featured: true, inStock: true })
        .sort({ rating: -1, createdAt: -1 })
        .limit(6);

      console.log(`Found ${products.length} featured products`);

      return products;
    } catch (error) {
      console.error('Error fetching featured products:', error);
      throw error;
    }
  }

  // Get product by ID
  async getProductById(id) {
    try {
      console.log('Fetching product by ID:', id);

      const product = await Product.findById(id);

      if (!product) {
        throw new Error('Product not found');
      }

      console.log('Product found:', product.name);

      return product;
    } catch (error) {
      console.error('Error fetching product by ID:', error);
      throw error;
    }
  }

  // Delete product
  async deleteProduct(id) {
    try {
      console.log('Deleting product:', id);

      const product = await Product.findById(id);

      if (!product) {
        throw new Error('Product not found');
      }

      // Delete associated image file
      if (product.image) {
        const filename = path.basename(product.image);
        const filePath = path.join(__dirname, '../uploads/products', filename);
        deleteFile(filePath);
      }

      await Product.findByIdAndDelete(id);

      console.log('Product deleted successfully:', id);

      return { message: 'Product deleted successfully' };
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }

  // Update product
  async updateProduct(id, updateData, imageFile = null) {
    try {
      console.log('Updating product:', id);
      console.log('Update data received:', updateData);
      console.log('Raw featured value in update:', updateData.featured);
      console.log('Featured value type in update:', typeof updateData.featured);

      const product = await Product.findById(id);

      if (!product) {
        throw new Error('Product not found');
      }

      // Handle new image upload
      if (imageFile) {
        // Delete old image
        if (product.image) {
          const oldFilename = path.basename(product.image);
          const oldFilePath = path.join(__dirname, '../uploads/products', oldFilename);
          deleteFile(oldFilePath);
        }

        updateData.image = `/uploads/products/${imageFile.filename}`;
      }

      // Process update data
      if (updateData.price) {
        updateData.price = parseFloat(updateData.price);
      }

      if (updateData.plantTypes && !Array.isArray(updateData.plantTypes)) {
        updateData.plantTypes = [updateData.plantTypes].filter(Boolean);
      }

      if (updateData.featured !== undefined) {
        // Fix the featured field processing for updates
        updateData.featured = updateData.featured === 'true' || updateData.featured === true || updateData.featured === 'on';
        console.log('Processed featured value in update:', updateData.featured);
      }

      if (updateData.inStock !== undefined) {
        updateData.inStock = updateData.inStock !== 'false' && updateData.inStock !== false;
      }

      console.log('Final update data:', updateData);

      const updatedProduct = await Product.findByIdAndUpdate(id, updateData, { new: true });

      console.log('Product updated successfully:', updatedProduct._id);
      console.log('Updated product featured field:', updatedProduct.featured);

      return updatedProduct;
    } catch (error) {
      console.error('Error updating product:', error);

      // Delete uploaded file if update fails
      if (imageFile) {
        const filePath = path.join(__dirname, '../uploads/products', imageFile.filename);
        deleteFile(filePath);
      }

      throw error;
    }
  }
}

module.exports = new ProductService();