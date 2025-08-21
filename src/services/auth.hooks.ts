import { useMutation } from "react-query";
import { useAuth } from "../store";
import { authService } from "./api.service";

// Type definitions
export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterData = {
  name: string;
  email: string;
  password: string;
  role: "user" | "merchant";
};

// Custom hooks for authentication operations
export const useLogin = () => {
  const { login, user } = useAuth();

  return useMutation(async (credentials: LoginCredentials) => {
    try {
      // Make a single API call to login
      const response = await authService.login(credentials);
      const { token } = response.data;

      // Parse JWT to get user data directly
      const payload = JSON.parse(atob(token.split(".")[1]));

      // Store token and user data
      localStorage.setItem("token", token);
      localStorage.setItem("userRole", payload.role);
      localStorage.setItem("userId", payload.id);
      localStorage.setItem("userEmail", payload.email);

      // Update auth context
      login(credentials.email, credentials.password);

      // Log token information for debugging
      console.log("Login successful, token stored. Role:", payload.role);

      return {
        token,
        user: {
          id: payload.id,
          email: payload.email,
          role: payload.role,
        },
      };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  });
};

export const useRegister = () => {
  return useMutation(async (userData: RegisterData) => {
    try {
      // Register the user
      const response = await authService.register(userData);
      return response.data;
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  });
};
