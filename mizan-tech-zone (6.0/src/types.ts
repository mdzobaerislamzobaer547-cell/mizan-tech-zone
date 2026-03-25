export interface Product {
  id: string;
  productId?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  features: string[];
  rating: number;
  reviews: number;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}
