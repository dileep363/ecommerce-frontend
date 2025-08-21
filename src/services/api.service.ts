import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
      console.log(`Adding token to request: ${config.url}`);
    } else {
      console.warn(`No token found for request: ${config.url}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle token errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error(
      `API Error for ${error.config?.url}:`,
      error.response?.data || error.message
    );

    // Only handle 401 errors that are NOT from the login or register endpoints
    if (
      error.response &&
      error.response.status === 401 &&
      !error.config.url.includes("/auth/login") &&
      !error.config.url.includes("/auth/register")
    ) {
      console.log("Authentication error, logging out");
      // Clear token and user data
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");
      localStorage.removeItem("userId");
      localStorage.removeItem("userEmail");

      // Redirect to login page if not already there
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  register: (userData: any) => api.post("/auth/register", userData),
  login: (credentials: any) => api.post("/auth/login", credentials),
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
  },
};

// Product services
export const productService = {
  getAllProducts: (filters = {}) => api.get("/products", { params: filters }),
  getProductById: (id: string) => api.get(`/products/${id}`),
  getMerchantProducts: () => api.get("/products/merchant/my-products"), // Ensure this exact path matches server route
  createProduct: (productData: any) => api.post("/products", productData),
  updateProduct: (id: string, productData: any) =>
    api.patch(`/products/${id}`, productData),
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
};

export default api;
