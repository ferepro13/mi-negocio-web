import { createContext, useContext } from "react";

// CartContext vive aquí para que CartContext.jsx solo exporte el componente CartProvider
// y así no violar la regla de Fast Refresh
export const CartContext = createContext(null);

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider");
  }
  return context;
}
