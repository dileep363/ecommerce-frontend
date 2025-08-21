import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import React from "react";
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

// Import components and providers
import AddEditProduct from "./pages/AddEditProduct";
import Login from "./pages/Login";
import MerchantDashboard from "./pages/MerchantDashboard";
import ProductDetail from "./pages/ProductDetail";
import ProductList from "./pages/ProductList";
import Register from "./pages/Register";
import { AppProvider, useAuth } from "./store";

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: "#2196f3",
    },
    secondary: {
      main: "#f50057",
    },
    background: {
      default: "#f5f5f5",
    },
  },
  typography: {
    fontFamily: [
      "Roboto",
      "Arial",
      "sans-serif",
      '"Segoe UI"',
      "Helvetica",
    ].join(","),
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

// Auth-protected route component
type ProtectedRouteProps = {
  children: React.ReactNode;
  requiredRole?: string | null;
};

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole = null,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

// AppRoutes component uses auth context
const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/"
        element={isAuthenticated ? <ProductList /> : <Navigate to="/login" />}
      />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Merchant-only routes */}
      <Route
        path="/merchant/dashboard"
        element={
          <ProtectedRoute requiredRole="merchant">
            <MerchantDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/merchant/product/add"
        element={
          <ProtectedRoute requiredRole="merchant">
            <AddEditProduct />
          </ProtectedRoute>
        }
      />
      <Route
        path="/merchant/product/edit/:id"
        element={
          <ProtectedRoute requiredRole="merchant">
            <AddEditProduct />
          </ProtectedRoute>
        }
      />

      {/* Redirect for unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// Main App component
function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppProvider>
        <Router>
          <ToastContainer position="top-right" autoClose={3000} />
          <AppRoutes />
        </Router>
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
