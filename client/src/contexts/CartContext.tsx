import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Cart, getCart, addToCart as apiAddToCart, updateCartItem, removeFromCart } from '@/api/cart';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';

interface CartContextType {
  cart: Cart | null;
  items: any[]; // Add items property
  loading: boolean;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  const refreshCart = async () => {
    console.log('CartContext: refreshCart called, isAuthenticated:', isAuthenticated);
    
    // Don't fetch cart if user is not authenticated
    if (!isAuthenticated) {
      console.log('CartContext: User not authenticated, skipping cart fetch');
      setCart(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('CartContext: Making API call to getCart');
      const response = await getCart() as { success: boolean; cart: Cart };
      console.log('CartContext: getCart response:', response);
      setCart(response.cart);
      console.log('CartContext: Cart state updated with:', response.cart);
    } catch (error) {
      console.error('CartContext: Error fetching cart:', error);
      
      // Only show error toast if user is still authenticated
      // This prevents showing errors during logout
      if (isAuthenticated) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to load cart",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
      console.log('CartContext: refreshCart completed, loading set to false');
    }
  };

  const addToCart = async (productId: string, quantity: number) => {
    console.log('CartContext: addToCart called with productId:', productId, 'quantity:', quantity);
    
    if (!isAuthenticated) {
      console.log('CartContext: User not authenticated, cannot add to cart');
      return;
    }

    try {
      const response = await apiAddToCart({ productId, quantity }) as { success: boolean; cart: Cart; message: string };
      console.log('CartContext: addToCart response:', response);
      setCart(response.cart);
      console.log('CartContext: Cart state updated after adding item');
      toast({
        title: "Success",
        description: response.message,
      });
    } catch (error) {
      console.error('CartContext: Error adding to cart:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add item to cart",
        variant: "destructive",
      });
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    console.log('CartContext: updateQuantity called with itemId:', itemId, 'quantity:', quantity);
    
    if (!isAuthenticated) {
      console.log('CartContext: User not authenticated, cannot update cart');
      return;
    }

    try {
      const response = await updateCartItem({ itemId, quantity }) as { success: boolean; cart: Cart; message: string };
      console.log('CartContext: updateQuantity response:', response);
      setCart(response.cart);
      console.log('CartContext: Cart state updated after quantity update');
      toast({
        title: "Success",
        description: response.message,
      });
    } catch (error) {
      console.error('CartContext: Error updating cart:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update cart",
        variant: "destructive",
      });
    }
  };

  const removeItem = async (itemId: string) => {
    console.log('CartContext: removeItem called with itemId:', itemId);
    
    if (!isAuthenticated) {
      console.log('CartContext: User not authenticated, cannot remove from cart');
      return;
    }

    try {
      const response = await removeFromCart(itemId) as { success: boolean; cart: Cart; message: string };
      console.log('CartContext: removeItem response:', response);
      setCart(response.cart);
      console.log('CartContext: Cart state updated after item removal');
      toast({
        title: "Success",
        description: response.message,
      });
    } catch (error) {
      console.error('CartContext: Error removing from cart:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to remove item",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    console.log('CartContext: useEffect triggered - isAuthenticated changed to:', isAuthenticated);
    refreshCart();
  }, [isAuthenticated]);

  // Extract items from cart, defaulting to empty array if cart is null or items is undefined
  const items = cart?.items || [];
  console.log('CartContext: Current cart items:', items);

  const value: CartContextType = {
    cart,
    items, // Expose items directly
    loading,
    addToCart,
    updateQuantity,
    removeItem,
    refreshCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};