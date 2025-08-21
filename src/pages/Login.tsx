import { yupResolver } from "@hookform/resolvers/yup";
import { Login as LoginIcon } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Link as MuiLink,
  TextField,
  Typography,
} from "@mui/material";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as yup from "yup";
import { useLogin } from "../services/auth.hooks";

// Form validation schema with Yup
const validationSchema = yup.object().shape({
  email: yup.string().email("Email is invalid").required("Email is required"),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

// Form data type
type FormData = {
  email: string;
  password: string;
};

const Login: React.FC = () => {
  const navigate = useNavigate();
  const login = useLogin();

  // Initialize React Hook Form with Yup resolver
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<FormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      const result = await login.mutateAsync(data);
      toast.success("Login successful! Redirecting...");

      console.log("result :>> ", result);

      // Check user role and redirect accordingly
      if (result && result.user && result.user.role === "merchant") {
        setTimeout(() => navigate("/merchant/dashboard"), 1500);
      } else {
        setTimeout(() => navigate("/"), 1500);
      }
    } catch (error) {
      console.error("Login error:", error);

      // Handle different error types
      if (error instanceof Error) {
        if (error.message.includes("credentials")) {
          setError("email", {
            type: "manual",
            message: "Invalid email or password",
          });
          setError("password", {
            type: "manual",
            message: "Invalid email or password",
          });
          toast.error("Invalid email or password");
        } else {
          toast.error(`Login failed: ${error.message}`);
        }
      } else {
        toast.error("Login failed. Please try again.");
      }
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <Card elevation={3} sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: 4 }}>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ display: "flex", flexDirection: "column", gap: 3 }}
          >
            <Box sx={{ textAlign: "center", mb: 2 }}>
              <Typography
                variant="h4"
                component="h1"
                fontWeight="bold"
                gutterBottom
              >
                Login
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enter your credentials to access your account
              </Typography>
            </Box>

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  fullWidth
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  required
                  autoFocus
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Password"
                  type="password"
                  fullWidth
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  required
                />
              )}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              startIcon={<LoginIcon />}
              disabled={login.isLoading}
              sx={{ mt: 2 }}
            >
              {login.isLoading ? (
                <>
                  <CircularProgress size={24} sx={{ mr: 1 }} /> Logging in...
                </>
              ) : (
                "Login"
              )}
            </Button>

            <Box sx={{ textAlign: "center", mt: 2 }}>
              <Typography variant="body2">
                Don't have an account?{" "}
                <MuiLink component={Link} to="/register" underline="hover">
                  Register here
                </MuiLink>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Login;
