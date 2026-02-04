'use client';

import { useState, useEffect, useCallback } from 'react';
import { CartItem, Product } from '@/lib/types';

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settings, setSettings] = useState({ defaultDeliveryCharge: 50 });

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }

    fetch('/api/settings')
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(() => {});
  }, []);

  const saveCart = useCallback((newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cartUpdated'));
  }, []);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]') as CartItem[];
    const existingIndex = currentCart.findIndex(item => item.productId === product.id);

    const deliveryCharge = product.deliveryCharge ?? settings.defaultDeliveryCharge;

    if (existingIndex > -1) {
      currentCart[existingIndex].quantity += quantity;
    } else {
      currentCart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.images[0],
        deliveryCharge,
      });
    }

    saveCart(currentCart);
  }, [settings.defaultDeliveryCharge, saveCart]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]') as CartItem[];

    if (quantity <= 0) {
      const newCart = currentCart.filter(item => item.productId !== productId);
      saveCart(newCart);
    } else {
      const newCart = currentCart.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      );
      saveCart(newCart);
    }
  }, [saveCart]);

  const removeFromCart = useCallback((productId: string) => {
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]') as CartItem[];
    const newCart = currentCart.filter(item => item.productId !== productId);
    saveCart(newCart);
  }, [saveCart]);

  const clearCart = useCallback(() => {
    saveCart([]);
  }, [saveCart]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge = cart.length > 0
    ? Math.max(...cart.map(item => item.deliveryCharge))
    : 0;
  const total = subtotal + deliveryCharge;

  return {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryCharge,
    total,
    itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
  };
}
