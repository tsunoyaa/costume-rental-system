import React, { createContext, useState } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem('rentalCart') || '[]');
  });

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('rentalCart', JSON.stringify(newCart));
  };

  const addToCart = (item) => {
    const existingIndex = cart.findIndex(
      (i) => i.costume === item.costume && i.size === item.size && i.color === item.color
    );
    let updated;
    if (existingIndex > -1) {
      updated = [...cart];
      updated[existingIndex].quantity += item.quantity;
    } else {
      updated = [...cart, item];
    }
    saveCart(updated);
  };

  const removeFromCart = (index) => {
    const updated = cart.filter((_, idx) => idx !== index);
    saveCart(updated);
  };

  const clearCart = () => saveCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
