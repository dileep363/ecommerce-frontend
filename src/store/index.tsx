import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { QueryClient, QueryClientProvider } from "react-query";
import { authService } from "../services/api.service";

// Define types
type User = {
  id: string;
  email: string;
  role: "user" | "merchant";
};

// Create the query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Auth context type
type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    role: string
  ) => Promise<void>;
  logout: () => void;
};

// Create context
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Auth Provider
type AuthProviderProps = {
  children: ReactNode;
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for token in local storage on initial load
    const token = localStorage.getItem("token");
    const userRole = localStorage.getItem("userRole");
    const userId = localStorage.getItem("userId");
    const userEmail = localStorage.getItem("userEmail");

    if (token && userRole && userId && userEmail) {
      setUser({
        id: userId,
        email: userEmail,
        role: userRole as "user" | "merchant",
      });
    }

    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Check if we're being called from the useLogin hook (which already made the API call)
      // If the user data is already in localStorage, don't make another API call
      const existingToken = localStorage.getItem("token");
      const existingRole = localStorage.getItem("userRole");
      const existingId = localStorage.getItem("userId");
      const existingEmail = localStorage.getItem("userEmail");

      if (existingToken && existingRole && existingId && existingEmail) {
        console.log("Using existing token and user data from localStorage");
        setUser({
          id: existingId,
          email: existingEmail,
          role: existingRole as "user" | "merchant",
        });
      } else {
        // Only make API call if no token exists (direct login)
        const response = await authService.login({ email, password });
        const { token } = response.data;

        // Parse JWT to get user data
        const payload = JSON.parse(atob(token.split(".")[1]));
        console.log("Login response payload:", payload);

        localStorage.setItem("token", token);
        localStorage.setItem("userRole", payload.role);
        localStorage.setItem("userId", payload.id);
        localStorage.setItem("userEmail", payload.email);

        setUser({
          id: payload.id,
          email: payload.email,
          role: payload.role,
        });
      }

      // Invalidate all product queries to refetch with new auth token
      queryClient.invalidateQueries(["products"]);
      queryClient.invalidateQueries(["merchantProducts"]);
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: string
  ) => {
    setIsLoading(true);
    try {
      const response = await authService.register({
        name,
        email,
        password,
        role,
      });
      const { token } = response.data;

      // Parse JWT to get user data
      const payload = JSON.parse(atob(token.split(".")[1]));

      localStorage.setItem("token", token);
      localStorage.setItem("userRole", payload.role);
      localStorage.setItem("userId", payload.id);
      localStorage.setItem("userEmail", payload.email);

      setUser({
        id: payload.id,
        email: payload.email,
        role: payload.role,
      });
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    setUser(null);

    // Clear all queries when logging out
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// React Query Provider wrapper
export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
};
