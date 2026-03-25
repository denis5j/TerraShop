const CustomizerOption = require('../models/CustomizerOption');
const CustomProduct = require('../models/CustomProduct');
const { deleteFile } = require('../utils/imageUpload');
const path = require('path');

class CustomizerService {
  // Get all customizer options grouped by type
  async getCustomizerOptions() {
    try {
      console.log('Fetching customizer options');

      // First check if we have any options at all
      const totalCount = await CustomizerOption.countDocuments();
      console.log(`Total customizer options in database: ${totalCount}`);

      // Check if we have glass options specifically
      const glassCount = await CustomizerOption.countDocuments({ type: 'glass' });
      console.log(`Glass options in database: ${glassCount}`);

      if (totalCount === 0) {
        console.log('No customizer options found, seeding initial data...');
        await this.seedInitialData();
      } else if (glassCount === 0) {
        console.log('No glass options found, adding glass options...');
        await this.addGlassOptions();
      } else {
        // Check for and fix broken image URLs
        await this.fixBrokenImageUrls();
      }

      const options = await CustomizerOption.find({ available: true }).sort({ type: 1, name: 1 });
      console.log(`Found ${options.length} available customizer options`);

      // Group options by type
      const groupedOptions = options.reduce((acc, option) => {
        if (!acc[option.type]) {
          acc[option.type] = [];
        }
        acc[option.type].push(option);
        return acc;
      }, {});

      console.log('Grouped options by type:', Object.keys(groupedOptions));

      // Format response to match frontend expectations
      const categories = Object.keys(groupedOptions).map(type => ({
        _id: type,
        name: this.getTypeName(type),
        type: type,
        options: groupedOptions[type]
      }));

      console.log(`Returning ${categories.length} categories with options:`,
        categories.map(c => `${c.name}: ${c.options.length} options`));

      return categories;
    } catch (error) {
      console.error('Error fetching customizer options:', error);
      throw error;
    }
  }

  // Fix broken image URLs in existing database entries
  async fixBrokenImageUrls() {
    try {
      console.log('Checking for broken image URLs...');

      // List of known broken URLs and their replacements
      const brokenUrls = {
        'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=200&h=200&fit=crop': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&h=200&fit=crop'
      };

      let fixedCount = 0;

      for (const [brokenUrl, replacementUrl] of Object.entries(brokenUrls)) {
        const optionsWithBrokenUrl = await CustomizerOption.find({ image: brokenUrl });
        
        if (optionsWithBrokenUrl.length > 0) {
          console.log(`Found ${optionsWithBrokenUrl.length} options with broken URL: ${brokenUrl}`);
          
          for (const option of optionsWithBrokenUrl) {
            console.log(`Fixing image URL for option: ${option.name}`);
            option.image = replacementUrl;
            await option.save();
            fixedCount++;
          }
        }
      }

      if (fixedCount > 0) {
        console.log(`Fixed ${fixedCount} broken image URLs`);
      } else {
        console.log('No broken image URLs found');
      }
    } catch (error) {
      console.error('Error fixing broken image URLs:', error);
      // Don't throw error here, just log it so the main function continues
    }
  }

  // Get all customizer options for admin management (includes unavailable ones)
  async getAllOptionsForAdmin() {
    try {
      console.log('Fetching all customizer options for admin');

      // Also fix broken URLs when admin loads the page
      await this.fixBrokenImageUrls();

      const options = await CustomizerOption.find().sort({ type: 1, name: 1 });
      console.log(`Found ${options.length} total customizer options for admin`);

      return options;
    } catch (error) {
      console.error('Error fetching customizer options for admin:', error);
      throw error;
    }
  }

  // Create new customizer option
  async createCustomizerOption(optionData, imageFile) {
    try {
      console.log('Creating new customizer option:', optionData.name);
      console.log('Option data received:', optionData);
      console.log('Image file received:', imageFile);

      if (!imageFile) {
        throw new Error('Option image is required');
      }

      // Create image URL
      const imageUrl = `/uploads/products/${imageFile.filename}`;
      console.log('Generated image URL:', imageUrl);

      const optionToSave = {
        name: optionData.name,
        type: optionData.type,
        image: imageUrl,
        price: parseFloat(optionData.price),
        description: optionData.description || '',
        available: optionData.available !== 'false' && optionData.available !== false
      };

      console.log('Option object to save:', optionToSave);

      const option = new CustomizerOption(optionToSave);
      const savedOption = await option.save();

      console.log('Customizer option saved successfully:', savedOption._id);

      return savedOption;
    } catch (error) {
      console.error('Error creating customizer option:', error);

      // Delete uploaded file if option creation fails
      if (imageFile) {
        console.log('Deleting uploaded file due to error');
        const filePath = path.join(__dirname, '../uploads/products', imageFile.filename);
        deleteFile(filePath);
      }

      throw error;
    }
  }

  // Update customizer option
  async updateCustomizerOption(id, updateData, imageFile = null) {
    try {
      console.log('Updating customizer option:', id);
      console.log('Update data received:', updateData);

      const option = await CustomizerOption.findById(id);

      if (!option) {
        throw new Error('Customizer option not found');
      }

      // Handle new image upload
      if (imageFile) {
        // Delete old image
        if (option.image) {
          const oldFilename = path.basename(option.image);
          const oldFilePath = path.join(__dirname, '../uploads/products', oldFilename);
          deleteFile(oldFilePath);
        }

        updateData.image = `/uploads/products/${imageFile.filename}`;
      }

      // Process update data
      if (updateData.price) {
        updateData.price = parseFloat(updateData.price);
      }

      if (updateData.available !== undefined) {
        updateData.available = updateData.available !== 'false' && updateData.available !== false;
      }

      console.log('Final update data:', updateData);

      const updatedOption = await CustomizerOption.findByIdAndUpdate(id, updateData, { new: true });

      console.log('Customizer option updated successfully:', updatedOption._id);

      return updatedOption;
    } catch (error) {
      console.error('Error updating customizer option:', error);

      // Delete uploaded file if update fails
      if (imageFile) {
        const filePath = path.join(__dirname, '../uploads/products', imageFile.filename);
        deleteFile(filePath);
      }

      throw error;
    }
  }

  // Delete customizer option
  async deleteCustomizerOption(id) {
    try {
      console.log('Deleting customizer option:', id);

      const option = await CustomizerOption.findById(id);

      if (!option) {
        throw new Error('Customizer option not found');
      }

      // Delete associated image file
      if (option.image) {
        const filename = path.basename(option.image);
        const filePath = path.join(__dirname, '../uploads/products', filename);
        deleteFile(filePath);
      }

      await CustomizerOption.findByIdAndDelete(id);

      console.log('Customizer option deleted successfully:', id);

      return { message: 'Customizer option deleted successfully' };
    } catch (error) {
      console.error('Error deleting customizer option:', error);
      throw error;
    }
  }

  // Calculate price for custom terrarium configuration
  async calculateCustomPrice(config) {
    try {
      console.log('Calculating custom terrarium price for config:', config);

      const breakdown = {};
      let totalPrice = 0;

      // Calculate price for each component (skip empty selections)
      for (const [componentType, optionId] of Object.entries(config)) {
        if (optionId) { // Only process non-empty selections
          const option = await CustomizerOption.findById(optionId);
          if (option) {
            breakdown[componentType] = option.price;
            totalPrice += option.price;
            console.log(`Added ${componentType}: ${option.name} - $${option.price}`);
          } else {
            console.warn(`Option not found for ${componentType}: ${optionId}`);
            breakdown[componentType] = 0;
          }
        } else {
          // Component not selected - no price added
          breakdown[componentType] = 0;
          console.log(`Skipped ${componentType}: not selected`);
        }
      }

      console.log(`Total calculated price: $${totalPrice.toFixed(2)}`);

      return {
        totalPrice: parseFloat(totalPrice.toFixed(2)),
        breakdown
      };
    } catch (error) {
      console.error('Error calculating custom price:', error);
      throw error;
    }
  }

  // Create custom terrarium product
  async createCustomTerrarium(userId, config, totalPrice) {
    try {
      console.log('Creating custom terrarium for user:', userId);
      console.log('Configuration:', config);
      console.log('Total price:', totalPrice);

      // Create custom product
      const customProduct = new CustomProduct({
        name: 'Custom Terrarium',
        description: 'Your custom designed terrarium',
        price: totalPrice,
        configuration: {
          glass: config.glass || null,
          grass: config.grass || null,
          ground: config.ground || null,
          smallPlant1: config.smallPlant1 || null,
          smallPlant2: config.smallPlant2 || null,
          smallPlant3: config.smallPlant3 || null,
          largePlant: config.largePlant || null,
          rocks: config.rocks || null
        },
        user: userId
      });

      await customProduct.save();
      console.log('Custom terrarium created with ID:', customProduct._id);

      return customProduct;
    } catch (error) {
      console.error('Error creating custom terrarium:', error);
      throw error;
    }
  }

  // Helper method to get display name for option types
  getTypeName(type) {
    const typeNames = {
      glass: 'Glass Container',
      grass: 'Grass Type',
      ground: 'Ground/Substrate',
      smallPlants: 'Small Plants',
      largePlants: 'Large/Focal Plant',
      rocks: 'Rock Types'
    };
    return typeNames[type] || type;
  }

  // Add glass options to existing database
  async addGlassOptions() {
    try {
      console.log('Adding glass options to database');

      const glassOptions = [
        {
          name: 'Round Glass Bowl',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
          price: 24.99,
          description: 'Classic round glass terrarium container'
        },
        {
          name: 'Geometric Glass Cube',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop',
          price: 32.99,
          description: 'Modern geometric cube-shaped glass container'
        },
        {
          name: 'Hanging Glass Orb',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200&h=200&fit=crop',
          price: 28.99,
          description: 'Elegant hanging spherical glass container'
        },
        {
          name: 'Tall Glass Cylinder',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1463320726281-696a485928c7?w=200&h=200&fit=crop',
          price: 35.99,
          description: 'Tall cylindrical glass container for vertical displays'
        }
      ];

      await CustomizerOption.insertMany(glassOptions);
      console.log(`Successfully added ${glassOptions.length} glass options`);
    } catch (error) {
      console.error('Error adding glass options:', error);
      throw error;
    }
  }

  // Seed initial data (for development purposes)
  async seedInitialData() {
    try {
      console.log('Checking if customizer options need to be seeded');

      const existingCount = await CustomizerOption.countDocuments();
      if (existingCount > 0) {
        console.log(`${existingCount} customizer options already exist, skipping seed`);
        return;
      }

      console.log('Seeding initial customizer options');

      const initialOptions = [
        // Glass container options - using more reliable image URLs
        {
          name: 'Round Glass Bowl',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
          price: 24.99,
          description: 'Classic round glass terrarium container'
        },
        {
          name: 'Geometric Glass Cube',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop',
          price: 32.99,
          description: 'Modern geometric cube-shaped glass container'
        },
        {
          name: 'Hanging Glass Orb',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200&h=200&fit=crop',
          price: 28.99,
          description: 'Elegant hanging spherical glass container'
        },
        {
          name: 'Tall Glass Cylinder',
          type: 'glass',
          image: 'https://images.unsplash.com/photo-1463320726281-696a485928c7?w=200&h=200&fit=crop',
          price: 35.99,
          description: 'Tall cylindrical glass container for vertical displays'
        },

        // Grass options - using more reliable plant/moss images
        {
          name: 'Moss Carpet',
          type: 'grass',
          image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&h=200&fit=crop',
          price: 5.99,
          description: 'Soft, lush moss carpet perfect for terrarium floors'
        },
        {
          name: 'Baby Tears',
          type: 'grass',
          image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop',
          price: 7.99,
          description: 'Delicate small-leaved ground cover'
        },
        {
          name: 'Irish Moss',
          type: 'grass',
          image: 'https://images.unsplash.com/photo-1463320726281-696a485928c7?w=200&h=200&fit=crop',
          price: 6.99,
          description: 'Dense, cushion-forming moss'
        },

        // Ground/Substrate options - using soil/earth images
        {
          name: 'Peat Moss',
          type: 'ground',
          image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop',
          price: 4.99,
          description: 'Natural, moisture-retaining substrate'
        },
        {
          name: 'Coconut Coir',
          type: 'ground',
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
          price: 5.99,
          description: 'Sustainable, well-draining growing medium'
        },
        {
          name: 'Sand Mix',
          type: 'ground',
          image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200&h=200&fit=crop',
          price: 3.99,
          description: 'Well-draining sand and soil mixture'
        },

        // Small plants - using reliable plant images
        {
          name: 'Mini Fern',
          type: 'smallPlants',
          image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200&h=200&fit=crop',
          price: 8.99,
          description: 'Tiny fern perfect for small spaces'
        },
        {
          name: 'Air Plant',
          type: 'smallPlants',
          image: 'https://images.unsplash.com/photo-1463320726281-696a485928c7?w=200&h=200&fit=crop',
          price: 12.99,
          description: 'Low-maintenance epiphytic plant'
        },
        {
          name: 'Baby Succulent',
          type: 'smallPlants',
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
          price: 6.99,
          description: 'Small, water-storing desert plant'
        },

        // Large plants - using reliable plant images
        {
          name: 'Boston Fern',
          type: 'largePlants',
          image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop',
          price: 24.99,
          description: 'Classic, elegant fern for focal points'
        },
        {
          name: 'Fiddle Leaf Fig',
          type: 'largePlants',
          image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200&h=200&fit=crop',
          price: 29.99,
          description: 'Dramatic, broad-leaved statement plant'
        },
        {
          name: 'Snake Plant',
          type: 'largePlants',
          image: 'https://images.unsplash.com/photo-1463320726281-696a485928c7?w=200&h=200&fit=crop',
          price: 19.99,
          description: 'Hardy, upright succulent'
        },

        // Rocks - using reliable stone/rock images
        {
          name: 'River Stones',
          type: 'rocks',
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
          price: 9.99,
          description: 'Smooth, natural river stones'
        },
        {
          name: 'Lava Rock',
          type: 'rocks',
          image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop',
          price: 11.99,
          description: 'Porous volcanic rock for drainage'
        },
        {
          name: 'Decorative Crystals',
          type: 'rocks',
          image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200&h=200&fit=crop',
          price: 15.99,
          description: 'Beautiful crystalline decorative elements'
        }
      ];

      await CustomizerOption.insertMany(initialOptions);
      console.log(`Successfully seeded ${initialOptions.length} customizer options`);
    } catch (error) {
      console.error('Error seeding customizer options:', error);
      throw error;
    }
  }
}

module.exports = new CustomizerService();