import { yupResolver } from "@hookform/resolvers/yup";
import { AppRegistration, Business, Person } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Link as MuiLink,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as yup from "yup";
import { useRegister } from "../services/auth.hooks";

// Form validation schema with Yup
const validationSchema = yup.object().shape({
  name: yup.string().required("Name is required"),
  email: yup.string().email("Email is invalid").required("Email is required"),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  role: yup.string().oneOf(["user", "merchant"]).required("Role is required"),
});

// Form data type
type FormData = {
  name: string;
  email: string;
  password: string;
  role: "user" | "merchant";
};

const Register: React.FC = () => {
  const navigate = useNavigate();
  const register = useRegister();

  // Initialize React Hook Form with Yup resolver
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<FormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "user",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await register.mutateAsync(data);
      toast.success("Registration successful! Redirecting to login page...");
      // Give the toast a chance to be seen, then navigate to login
      setTimeout(() => navigate("/login"), 1000);
    } catch (error) {
      console.error("Registration error:", error);

      // Handle different error types
      if (error instanceof Error) {
        if (error.message.includes("email already exists")) {
          setError("email", {
            type: "manual",
            message: "This email is already registered",
          });
          toast.error("This email is already registered");
        } else {
          toast.error(`Registration failed: ${error.message}`);
        }
      } else {
        toast.error("Registration failed. Please try again.");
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
                Create an Account
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Register to start shopping or selling
              </Typography>
            </Box>

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Full Name"
                  type="text"
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  required
                  autoFocus
                />
              )}
            />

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
                  helperText={
                    errors.password?.message ||
                    "Password must be at least 6 characters"
                  }
                  required
                />
              )}
            />

            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <FormControl component="fieldset" error={!!errors.role}>
                  <FormLabel component="legend">Account Type</FormLabel>
                  <RadioGroup {...field} row>
                    <FormControlLabel
                      value="user"
                      control={<Radio />}
                      label={
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Person sx={{ mr: 0.5 }} fontSize="small" /> User
                        </Box>
                      }
                    />
                    <FormControlLabel
                      value="merchant"
                      control={<Radio />}
                      label={
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Business sx={{ mr: 0.5 }} fontSize="small" />{" "}
                          Merchant
                        </Box>
                      }
                    />
                  </RadioGroup>
                  <FormHelperText>
                    {errors.role?.message ||
                      (field.value === "merchant"
                        ? "As a merchant, you can list and sell products"
                        : "As a user, you can browse and purchase products")}
                  </FormHelperText>
                </FormControl>
              )}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              startIcon={<AppRegistration />}
              disabled={register.isLoading}
              sx={{ mt: 2 }}
            >
              {register.isLoading ? (
                <>
                  <CircularProgress size={24} sx={{ mr: 1 }} /> Registering...
                </>
              ) : (
                "Register"
              )}
            </Button>

            <Box sx={{ textAlign: "center", mt: 2 }}>
              <Typography variant="body2">
                Already have an account?{" "}
                <MuiLink component={Link} to="/login" underline="hover">
                  Login here
                </MuiLink>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Register;
