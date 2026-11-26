import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Product } from "../hooks/useCatalog";

const STORAGE_KEY = "codeburger:cart";

export type CartItem = Product & { quantity: number };

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addProduct: (product: Product) => void;
  increase: (id: number) => void;
  decrease: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readStored);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const addProduct = (product: Product) =>
      setItems((prev) => {
        const found = prev.find((p) => p.id === product.id);
        if (found) {
          return prev.map((p) =>
            p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p,
          );
        }
        return [...prev, { ...product, quantity: 1 }];
      });

    const increase = (id: number) =>
      setItems((prev) =>
        prev.map((p) => (p.id === id ? { ...p, quantity: p.quantity + 1 } : p)),
      );

    const decrease = (id: number) =>
      setItems((prev) =>
        prev.flatMap((p) => {
          if (p.id !== id) return [p];
          return p.quantity > 1 ? [{ ...p, quantity: p.quantity - 1 }] : [];
        }),
      );

    const remove = (id: number) =>
      setItems((prev) => prev.filter((p) => p.id !== id));

    return {
      items,
      totalItems: items.reduce((acc, p) => acc + p.quantity, 0),
      totalPrice: items.reduce((acc, p) => acc + p.priceFinal * p.quantity, 0),
      addProduct,
      increase,
      decrease,
      remove,
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart deve ser usado dentro de <CartProvider>");
  }
  return ctx;
}
