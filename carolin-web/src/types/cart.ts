export interface CartItem {
  variantId: number;
  sku: string;
  price: number;
  quantity: number;
}

export interface CartContextType {
  items: CartItem[];
  itemCount: number;
  cartTotal: number;
  isCartLoading: boolean;
  addItem: (item: CartItem) => Promise<void>;
  removeItem: (variantId: number) => Promise<void>;
  updateQuantity: (variantId: number, quantity: number) => Promise<void>;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}
