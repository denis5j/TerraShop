import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Star, Leaf, Droplets, Sun, Shield, Award, Users, Heart } from 'lucide-react';
import { getFeaturedProducts, Product } from '@/api/products';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/useToast';

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    const loadFeaturedProducts = async () => {
      try {
        const response = await getFeaturedProducts() as { products: Product[] };
        setFeaturedProducts(response.products);
      } catch (error) {
        console.error('Error loading featured products:', error);
        toast({
          title: "Error",
          description: "Failed to load featured products",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadFeaturedProducts();
  }, [toast]);

  const handleAddToCart = async (productId: string) => {
    await addToCart(productId, 1);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950 dark:via-emerald-950 dark:to-teal-950">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative container mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="secondary" className="w-fit">
                  <Leaf className="w-4 h-4 mr-2" />
                  Premium Terrariums
                </Badge>
                <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent leading-tight">
                  Bring Nature
                  <br />
                  Into Your Home
                </h1>
                <p className="text-xl text-muted-foreground max-w-lg">
                  Discover our collection of handcrafted terrariums and create your own miniature ecosystem with our interactive customizer.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                  <Link to="/shop">Shop Now</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/customizer">Create Custom</Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 p-8">
                <img
                  src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=600&fit=crop"
                  alt="Beautiful terrarium"
                  className="w-full h-full object-cover rounded-2xl shadow-2xl"
                />
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg">
                <Sun className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What are Terrariums Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">What are Terrariums?</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Terrariums are miniature ecosystems enclosed in glass containers, creating a perfect balance of plants, moisture, and light.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Droplets className="w-8 h-8" />,
                title: "Self-Sustaining",
                description: "Creates its own water cycle through evaporation and condensation"
              },
              {
                icon: <Leaf className="w-8 h-8" />,
                title: "Low Maintenance",
                description: "Requires minimal care once properly established"
              },
              {
                icon: <Sun className="w-8 h-8" />,
                title: "Perfect Light",
                description: "Thrives in indirect sunlight, perfect for indoor spaces"
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Protected Environment",
                description: "Glass enclosure protects plants from external factors"
              }
            ].map((benefit, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 mb-4">
                    {benefit.icon}
                  </div>
                  <CardTitle className="text-xl">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{benefit.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 bg-gradient-to-br from-green-50/50 to-emerald-50/50 dark:from-green-950/50 dark:to-emerald-950/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Featured Terrariums</h2>
            <p className="text-xl text-muted-foreground">
              Handpicked selections from our premium collection
            </p>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-square bg-muted rounded-t-lg"></div>
                  <CardHeader>
                    <div className="h-6 bg-muted rounded"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map((product) => (
                <Card key={product._id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl group-hover:text-green-600 transition-colors">
                        {product.name}
                      </CardTitle>
                      <Badge variant="secondary">{product.size}</Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {product.description}
                    </CardDescription>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium ml-1">{product.rating}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">({product.reviews} reviews)</span>
                    </div>
                  </CardHeader>
                  <CardFooter className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-green-600">${product.price}</span>
                    <Button 
                      onClick={() => handleAddToCart(product._id)}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      Add to Cart
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Button asChild variant="outline" size="lg">
              <Link to="/shop">View All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Choose Our Terrariums?</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              We're passionate about creating beautiful, sustainable miniature ecosystems that bring joy to your space.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Award className="w-8 h-8" />,
                title: "Premium Quality",
                description: "Hand-selected plants and high-quality glass containers ensure longevity and beauty."
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: "Expert Craftsmanship",
                description: "Each terrarium is carefully assembled by our experienced horticulturists."
              },
              {
                icon: <Heart className="w-8 h-8" />,
                title: "Customer Satisfaction",
                description: "Over 1000+ happy customers with a 4.8/5 average rating across all products."
              }
            ].map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow border-0 bg-gradient-to-br from-white to-green-50/30 dark:from-gray-900 dark:to-green-950/30">
                <CardHeader>
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center text-white mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-green-50/50 to-emerald-50/50 dark:from-green-950/50 dark:to-emerald-950/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">What Our Customers Say</h2>
            <p className="text-xl text-muted-foreground">
              Real reviews from our terrarium enthusiasts
            </p>
          </div>

          <Carousel className="max-w-4xl mx-auto">
            <CarouselContent>
              {[
                {
                  name: "Sarah Johnson",
                  rating: 5,
                  review: "Absolutely love my tropical terrarium! It's been thriving for months and adds such a peaceful element to my home office.",
                  product: "Tropical Paradise Terrarium"
                },
                {
                  name: "Mike Chen",
                  rating: 5,
                  review: "The customizer tool is amazing! I was able to create exactly what I envisioned, and the quality exceeded my expectations.",
                  product: "Custom Desert Terrarium"
                },
                {
                  name: "Emily Rodriguez",
                  rating: 4,
                  review: "Beautiful craftsmanship and excellent customer service. My terrarium arrived perfectly packaged and is doing wonderfully.",
                  product: "Enchanted Forest Sphere"
                }
              ].map((testimonial, index) => (
                <CarouselItem key={index}>
                  <Card className="text-center border-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                    <CardHeader>
                      <div className="flex justify-center mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <CardTitle className="text-xl">{testimonial.name}</CardTitle>
                      <CardDescription className="text-sm text-green-600 font-medium">
                        {testimonial.product}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-lg italic text-muted-foreground">
                        "{testimonial.review}"
                      </p>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-emerald-600 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Your Terrarium Journey?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Browse our collection or create your own custom terrarium with our interactive designer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" variant="secondary">
              <Link to="/shop">Browse Collection</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-green-600">
              <Link to="/customizer">Design Your Own</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};