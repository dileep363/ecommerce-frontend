export enum UserRole {
  USER = "user",
  MERCHANT = "merchant",
}

export type User = {
  id: string;
  email: string;
  role: UserRole;
  name: string;
};

export type Product = {
  _id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  location?: string;
  imageURL?: string;
  merchantId: string;
};
