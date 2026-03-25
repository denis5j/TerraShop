import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, RotateCcw, Save, ShoppingCart, Palette, X } from 'lucide-react';
import { getCustomizerOptions, calculateCustomPrice, saveCustomDesign, addCustomTerrariumToCart, CustomizerCategory, CustomizerOption, CustomTerrariumConfig, isComponentRequired, getEmptySelectionText } from '@/api/customizer';
import { TerrariumPreview } from '@/components/TerrariumPreview';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/useToast';

export const CustomizerPage: React.FC = () => {
  const [categories, setCategories] = useState<CustomizerCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [config, setConfig] = useState<CustomTerrariumConfig>({
    glass: '',
    grass: '',
    ground: '',
    smallPlant1: '',
    smallPlant2: '',
    smallPlant3: '',
    largePlant: '',
    rocks: ''
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const [priceBreakdown, setPriceBreakdown] = useState<{ [key: string]: number }>({});
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [designName, setDesignName] = useState('');
  const { refreshCart } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    const loadCustomizerOptions = async () => {
      try {
        console.log('CustomizerPage: Starting to load customizer options...');
        const response = await getCustomizerOptions() as { categories: CustomizerCategory[] };
        console.log('CustomizerPage: Received customizer options response:', response);
        console.log('CustomizerPage: Number of categories received:', response.categories?.length || 0);

        setCategories(response.categories);

        // Set default selections (only required components)
        const defaultConfig: CustomTerrariumConfig = {
          glass: response.categories.find(c => c.type === 'glass')?.options[0]?._id || '',
          grass: response.categories.find(c => c.type === 'grass')?.options[0]?._id || '',
          ground: response.categories.find(c => c.type === 'ground')?.options[0]?._id || '',
          smallPlant1: '', // Optional - start empty
          smallPlant2: '', // Optional - start empty
          smallPlant3: '', // Optional - start empty
          largePlant: '',  // Optional - start empty
          rocks: ''        // Optional - start empty
        };
        console.log('CustomizerPage: Default config set:', defaultConfig);
        setConfig(defaultConfig);
      } catch (error) {
        console.error('CustomizerPage: Error loading customizer options:', error);
        toast({
          title: "Error",
          description: "Failed to load customizer options",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadCustomizerOptions();
  }, [toast]);

  useEffect(() => {
    const calculatePrice = async () => {
      // Only calculate price if required components are selected
      if (config.glass && config.grass && config.ground) {
        try {
          console.log('CustomizerPage: Calculating price for config:', config);
          const response = await calculateCustomPrice(config) as { totalPrice: number; breakdown: { [key: string]: number } };
          console.log('CustomizerPage: Price calculation result:', response);
          setTotalPrice(response.totalPrice);
          setPriceBreakdown(response.breakdown);
        } catch (error) {
          console.error('CustomizerPage: Error calculating price:', error);
        }
      }
    };

    calculatePrice();
  }, [config]);

  const navigateOption = (configKey: string, categoryType: string, direction: 'prev' | 'next') => {
    console.log('CustomizerPage: navigateOption called with:', { configKey, categoryType, direction });

    const category = categories.find(c => c.type === categoryType);
    console.log('CustomizerPage: Found category:', category?.name, 'with', category?.options?.length, 'options');

    if (!category) {
      console.error('CustomizerPage: Category not found for type:', categoryType);
      return;
    }

    const currentId = config[configKey as keyof CustomTerrariumConfig];
    console.log('CustomizerPage: Current ID for', configKey, ':', currentId);

    // Create extended options array that includes "no selection" for optional components
    const isRequired = isComponentRequired(categoryType);
    const extendedOptions = isRequired ? category.options : [{ _id: '', name: getEmptySelectionText(configKey), price: 0 }, ...category.options];

    const currentIndex = extendedOptions.findIndex(o => o._id === currentId);
    console.log('CustomizerPage: Current index:', currentIndex, 'in extended options of length:', extendedOptions.length);

    let newIndex;
    if (direction === 'prev') {
      newIndex = currentIndex > 0 ? currentIndex - 1 : extendedOptions.length - 1;
    } else {
      newIndex = currentIndex < extendedOptions.length - 1 ? currentIndex + 1 : 0;
    }

    console.log('CustomizerPage: New index:', newIndex);
    const newOptionId = extendedOptions[newIndex]._id;
    const newOptionName = extendedOptions[newIndex].name;
    console.log('CustomizerPage: New option ID:', newOptionId, 'Name:', newOptionName);

    setConfig(prev => {
      const newConfig = { ...prev, [configKey]: newOptionId };
      console.log('CustomizerPage: Setting new config:', newConfig);
      return newConfig;
    });
  };

  const getCurrentOptionIndex = (configKey: string, categoryType: string): number => {
    const category = categories.find(c => c.type === categoryType);
    const currentId = config[configKey as keyof CustomTerrariumConfig];

    const isRequired = isComponentRequired(categoryType);
    const extendedOptions = isRequired ? category?.options || [] : [{ _id: '', name: getEmptySelectionText(configKey), price: 0 }, ...(category?.options || [])];

    return Math.max(0, extendedOptions.findIndex(o => o._id === currentId));
  };

  const getOptionById = (categoryType: string, optionId: string): CustomizerOption | undefined => {
    if (!optionId) return undefined;
    const category = categories.find(c => c.type === categoryType);
    return category?.options.find(o => o._id === optionId);
  };

  const getCurrentDisplayInfo = (configKey: string, categoryType: string) => {
    const currentId = config[configKey as keyof CustomTerrariumConfig];

    if (!currentId) {
      return {
        name: getEmptySelectionText(configKey),
        price: 0
      };
    }

    const option = getOptionById(categoryType, currentId);
    return {
      name: option?.name || 'Loading...',
      price: option?.price || 0
    };
  };

  const clearSelection = (configKey: string, categoryType: string) => {
    if (isComponentRequired(categoryType)) {
      toast({
        title: "Cannot Remove",
        description: "This component is required and cannot be removed",
        variant: "destructive",
      });
      return;
    }

    setConfig(prev => ({
      ...prev,
      [configKey]: ''
    }));

    toast({
      title: "Component Removed",
      description: `${configKey.replace(/([A-Z])/g, ' $1').trim()} has been removed`,
    });
  };

  const resetToDefault = () => {
    if (categories.length > 0) {
      const defaultConfig: CustomTerrariumConfig = {
        glass: categories.find(c => c.type === 'glass')?.options[0]?._id || '',
        grass: categories.find(c => c.type === 'grass')?.options[0]?._id || '',
        ground: categories.find(c => c.type === 'ground')?.options[0]?._id || '',
        smallPlant1: '',
        smallPlant2: '',
        smallPlant3: '',
        largePlant: '',
        rocks: ''
      };
      setConfig(defaultConfig);
      toast({
        title: "Reset Complete",
        description: "Terrarium design has been reset to default",
      });
    }
  };

  const handleSaveDesign = async () => {
    if (!designName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a name for your design",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await saveCustomDesign({ config, name: designName }) as { designId: string; message: string };
      toast({
        title: "Success",
        description: response.message,
      });
      setSaveDialogOpen(false);
      setDesignName('');
    } catch (error) {
      console.error('CustomizerPage: Error saving design:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save design",
        variant: "destructive",
      });
    }
  };

  const handleAddToCart = async () => {
    try {
      console.log('CustomizerPage: Adding custom terrarium to cart with config:', config);
      setAddingToCart(true);

      const response = await addCustomTerrariumToCart(config, 1);
      console.log('CustomizerPage: Custom terrarium added to cart successfully:', response);

      // Refresh cart to show the new item
      await refreshCart();

      toast({
        title: "Added to Cart",
        description: `Custom terrarium ($${totalPrice.toFixed(2)}) added to cart successfully`,
      });
    } catch (error) {
      console.error('CustomizerPage: Error adding custom terrarium to cart:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add custom terrarium to cart"
      });
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50/30 to-emerald-50/30 dark:from-green-950/30 dark:to-emerald-950/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-xl text-muted-foreground">Loading customizer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 to-emerald-50/30 dark:from-green-950/30 dark:to-emerald-950/30">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
            <Palette className="w-10 h-10 text-green-600" />
            Terrarium Customizer
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Design your perfect terrarium by selecting each component. Watch your creation come to life in real-time!
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Preview Section */}
          <div className="lg:col-span-2">
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl">Your Custom Terrarium</CardTitle>
                <CardDescription>
                  Use the controls below to customize each element and watch your terrarium update in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Interactive Preview Component */}
                <TerrariumPreview
                  config={config}
                  categories={categories}
                  className="mb-6"
                />

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <Button onClick={resetToDefault} variant="outline">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset to Default
                  </Button>

                  <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Save className="w-4 h-4 mr-2" />
                        Save Design
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-white dark:bg-gray-900">
                      <DialogHeader>
                        <DialogTitle>Save Your Design</DialogTitle>
                        <DialogDescription>
                          Give your custom terrarium design a name to save it for later.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="py-4">
                        <Label htmlFor="design-name">Design Name</Label>
                        <Input
                          id="design-name"
                          value={designName}
                          onChange={(e) => setDesignName(e.target.value)}
                          placeholder="My Custom Terrarium"
                          className="mt-2"
                        />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleSaveDesign}>Save Design</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Controls & Pricing */}
          <div className="space-y-6">
            {/* Customization Controls */}
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Customize Components</CardTitle>
                <CardDescription>
                  Click the arrows to browse options for each component. Click X to remove optional components.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {[
                  { key: 'glass', label: 'Glass Container', categoryType: 'glass' },
                  { key: 'grass', label: 'Grass Type', categoryType: 'grass' },
                  { key: 'ground', label: 'Ground/Substrate', categoryType: 'ground' },
                  { key: 'smallPlant1', label: 'Small Plant 1', categoryType: 'smallPlants' },
                  { key: 'smallPlant2', label: 'Small Plant 2', categoryType: 'smallPlants' },
                  { key: 'smallPlant3', label: 'Small Plant 3', categoryType: 'smallPlants' },
                  { key: 'largePlant', label: 'Large/Focal Plant', categoryType: 'largePlants' },
                  { key: 'rocks', label: 'Rock Types', categoryType: 'rocks' }
                ].map(({ key, label, categoryType }) => {
                  const displayInfo = getCurrentDisplayInfo(key, categoryType);
                  const currentIndex = getCurrentOptionIndex(key, categoryType);
                  const category = categories.find(c => c.type === categoryType);
                  const isRequired = isComponentRequired(categoryType);
                  const isExtended = !isRequired;
                  const totalOptions = (category?.options.length || 0) + (isExtended ? 1 : 0);
                  const hasSelection = !!config[key as keyof CustomTerrariumConfig];

                  return (
                    <div key={key} className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        {label}
                        {isRequired && <Badge variant="secondary" className="text-xs">Required</Badge>}
                      </Label>
                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigateOption(key, categoryType, 'prev')}
                          className="shrink-0"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>

                        <div className="flex-1 text-center">
                          <div className="font-medium text-sm">{displayInfo.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {currentIndex + 1} of {totalOptions}
                          </div>
                          <div className="text-xs font-medium text-green-600">
                            {hasSelection ? `+$${displayInfo.price.toFixed(2)}` : '$0.00'}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigateOption(key, categoryType, 'next')}
                            className="shrink-0"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>

                          {!isRequired && hasSelection && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => clearSelection(key, categoryType)}
                              className="shrink-0 text-destructive hover:text-destructive"
                              title="Remove this component"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Pricing Card */}
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Pricing Breakdown</CardTitle>
                <CardDescription>
                  See how your selections affect the total price
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(priceBreakdown).map(([key, price]) => (
                  <div key={key} className="flex justify-between items-center text-sm">
                    <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className="font-medium">${price.toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total Price</span>
                    <span className="text-green-600">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
                <Button
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  size="lg"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {addingToCart ? 'Adding to Cart...' : 'Add to Cart'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};