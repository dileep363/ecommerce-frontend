import { useMutation, useQuery, useQueryClient } from "react-query";
import { productService } from "./api.service";

// Type definitions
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

export type ProductFilters = {
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

// Custom hooks for product operations
export const useProducts = (filters: ProductFilters = {}) => {
  return useQuery(
    ["products", filters],
    () => productService.getAllProducts(filters).then((res) => res.data),
    {
      staleTime: 1000 * 60 * 5, // 5 minutes
    }
  );
};

export const useProduct = (id: string) => {
  return useQuery(
    ["product", id],
    () => productService.getProductById(id).then((res) => res.data),
    {
      enabled: !!id,
    }
  );
};

export const useMerchantProducts = () => {
  return useQuery(["merchantProducts"], async () => {
    try {
      console.log("Calling merchant products API...");
      const response = await productService.getMerchantProducts();
      console.log("Merchant products API response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Merchant products API error:", error);
      throw error;
    }
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation(
    (productData: Omit<Product, "_id" | "merchantId">) =>
      productService.createProduct(productData).then((res) => res.data),
    {
      onSuccess: () => {
        // Invalidate relevant queries when a product is created
        queryClient.invalidateQueries(["products"]);
        queryClient.invalidateQueries(["merchantProducts"]);
      },
    }
  );
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation(
    ({ id, productData }: { id: string; productData: Partial<Product> }) =>
      productService.updateProduct(id, productData).then((res) => res.data),
    {
      onSuccess: (_, variables) => {
        // Invalidate specific queries when a product is updated
        queryClient.invalidateQueries(["products"]);
        queryClient.invalidateQueries(["merchantProducts"]);
        queryClient.invalidateQueries(["product", variables.id]);
      },
    }
  );
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation(
    (id: string) => productService.deleteProduct(id).then((res) => res.data),
    {
      onSuccess: () => {
        // Invalidate relevant queries when a product is deleted
        queryClient.invalidateQueries(["products"]);
        queryClient.invalidateQueries(["merchantProducts"]);
      },
    }
  );
};
