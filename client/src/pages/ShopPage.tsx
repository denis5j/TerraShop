import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Star, Filter, Search, ShoppingCart, X } from 'lucide-react';
import { getProducts, Product } from '@/api/products';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/useToast';

interface Filters {
  priceRange: [number, number];
  size: string;
  type: string;
  difficulty: string;
  search: string;
  plantTypes: string[];
}

export const ShopPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('');
  const [filters, setFilters] = useState<Filters>({
    priceRange: [0, 200],
    size: '',
    type: '',
    difficulty: '',
    search: '',
    plantTypes: []
  });
  const { addToCart } = useCart();
  const { toast } = useToast();

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await getProducts({
        filters: {
          priceRange: filters.priceRange,
          size: filters.size || undefined,
          type: filters.type === 'all-types' ? undefined : filters.type || undefined,
          difficulty: filters.difficulty === 'all-difficulties' ? undefined : filters.difficulty || undefined,
          search: filters.search || undefined
        },
        sort: sortBy || undefined
      }) as { products: Product[] };
      setProducts(response.products);
    } catch (error) {
      console.error('Error loading products:', error);
      toast({
        title: "Error",
        description: "Failed to load products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [filters, sortBy]);

  const handleAddToCart = async (productId: string) => {
    await addToCart(productId, 1);
  };

  const clearFilters = () => {
    setFilters({
      priceRange: [0, 200],
      size: '',
      type: '',
      difficulty: '',
      search: '',
      plantTypes: []
    });
    setSortBy('');
  };

  const FilterSection = () => (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-semibold">Search</Label>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search terrariums..."
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="pl-10"
          />
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-base font-semibold">Price Range</Label>
        <div className="mt-4 px-2">
          <Slider
            value={filters.priceRange}
            onValueChange={(value) => setFilters(prev => ({ ...prev, priceRange: value as [number, number] }))}
            max={200}
            min={0}
            step={5}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>${filters.priceRange[0]}</span>
            <span>${filters.priceRange[1]}</span>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-base font-semibold">Size</Label>
        <Select value={filters.size} onValueChange={(value) => setFilters(prev => ({ ...prev, size: value }))}>
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Any size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-sizes">Any size</SelectItem>
            <SelectItem value="Small">Small</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="Large">Large</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-base font-semibold">Type</Label>
        <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Any type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-types">Any type</SelectItem>
            <SelectItem value="Closed">Closed</SelectItem>
            <SelectItem value="Open">Open</SelectItem>
            <SelectItem value="Desert">Desert</SelectItem>
            <SelectItem value="Tropical">Tropical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-base font-semibold">Difficulty</Label>
        <Select value={filters.difficulty} onValueChange={(value) => setFilters(prev => ({ ...prev, difficulty: value }))}>
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Any difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-difficulties">Any difficulty</SelectItem>
            <SelectItem value="Beginner">Beginner</SelectItem>
            <SelectItem value="Intermediate">Intermediate</SelectItem>
            <SelectItem value="Advanced">Advanced</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-base font-semibold">Plant Types</Label>
        <div className="mt-2 space-y-2">
          {['Ferns', 'Moss', 'Succulents', 'Cacti', 'Air Plants', 'Orchids'].map((plantType) => (
            <div key={plantType} className="flex items-center space-x-2">
              <Checkbox
                id={plantType}
                checked={filters.plantTypes.includes(plantType)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setFilters(prev => ({ ...prev, plantTypes: [...prev.plantTypes, plantType] }));
                  } else {
                    setFilters(prev => ({ ...prev, plantTypes: prev.plantTypes.filter(p => p !== plantType) }));
                  }
                }}
              />
              <Label htmlFor={plantType} className="text-sm">{plantType}</Label>
            </div>
          ))}
        </div>
      </div>

      <Button onClick={clearFilters} variant="outline" className="w-full">
        <X className="w-4 h-4 mr-2" />
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 to-emerald-50/30 dark:from-green-950/30 dark:to-emerald-950/30">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Terrarium Collection</h1>
          <p className="text-xl text-muted-foreground">
            Discover our handcrafted terrariums and find the perfect miniature ecosystem for your space.
          </p>
        </div>

        <div className="flex gap-8">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block w-80 shrink-0">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FilterSection />
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Mobile Filter Button & Sort */}
            <div className="flex justify-between items-center mb-6">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                    <SheetDescription>
                      Refine your search to find the perfect terrarium.
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterSection />
                  </div>
                </SheetContent>
              </Sheet>

              <div className="flex items-center gap-4">
                <Label htmlFor="sort" className="text-sm font-medium">Sort by:</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Default" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="name">Name: A to Z</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-square bg-muted rounded-t-lg"></div>
                    <CardHeader>
                      <div className="h-6 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded w-2/3"></div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🌱</div>
                <h3 className="text-2xl font-semibold mb-2">No terrariums found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your filters to see more results.
                </p>
                <Button onClick={clearFilters} variant="outline">
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <Card key={product._id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex flex-col">
                    <div className="aspect-square overflow-hidden relative">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {!product.inStock && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Badge variant="destructive" className="text-lg px-4 py-2">
                            Out of Stock
                          </Badge>
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <Badge variant="secondary" className="bg-white/90 dark:bg-gray-900/90">
                          {product.size}
                        </Badge>
                      </div>
                    </div>
                    <CardHeader className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <CardTitle className="text-lg group-hover:text-green-600 transition-colors line-clamp-2 leading-tight flex-1">
                          {product.name}
                        </CardTitle>
                        <Badge 
                          variant={product.difficulty === 'Beginner' ? 'default' : product.difficulty === 'Intermediate' ? 'secondary' : 'destructive'}
                          className="shrink-0 text-xs"
                        >
                          {product.difficulty}
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-2 mb-3 flex-1">
                        {product.description}
                      </CardDescription>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium ml-1">{product.rating}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">({product.reviews})</span>
                        </div>
                        <Badge variant="outline" className="text-xs">{product.type}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {product.plantTypes.slice(0, 2).map((plantType) => (
                          <Badge key={plantType} variant="secondary" className="text-xs">
                            {plantType}
                          </Badge>
                        ))}
                        {product.plantTypes.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{product.plantTypes.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardFooter className="flex justify-between items-center pt-0 mt-auto">
                      <span className="text-xl font-bold text-green-600">${product.price}</span>
                      <Button
                        onClick={() => handleAddToCart(product._id)}
                        disabled={!product.inStock}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 text-sm px-3 py-2"
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};