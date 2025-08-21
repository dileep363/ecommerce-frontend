import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowBack, Save } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import * as yup from "yup";
import {
  useCreateProduct,
  useProduct,
  useUpdateProduct,
} from "../services/product.hooks";

// Form validation schema with Yup
const validationSchema = yup.object().shape({
  name: yup.string().required("Name is required"),
  description: yup.string().required("Description is required"),
  category: yup.string().required("Category is required"),
  subcategory: yup.string().nullable(),
  price: yup
    .number()
    .typeError("Price must be a number")
    .positive("Price must be positive")
    .required("Price is required"),
  location: yup.string().nullable(),
  imageURL: yup.string().url("Must be a valid URL").nullable(),
});

// Form data type
type ProductFormData = {
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  location?: string;
  imageURL?: string;
};

const categories = ["Fashion", "Electronics", "Home", "Books"];
const locations = ["New York", "Los Angeles", "Chicago", "Houston"];

const AddEditProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  // React Query hooks
  const { data: product, isLoading: isLoadingProduct } = useProduct(id || "");
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  // Initialize React Hook Form with Yup resolver
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: yupResolver(validationSchema) as any,
    defaultValues: {
      name: "",
      description: "",
      category: "",
      subcategory: "",
      price: 0,
      location: "",
      imageURL: "",
    },
  });

  // Set form values when product data loads in edit mode
  useEffect(() => {
    if (isEditMode && product) {
      reset({
        name: product.name,
        description: product.description,
        category: product.category,
        subcategory: product.subcategory || "",
        price: product.price,
        location: product.location || "",
        imageURL: product.imageURL || "",
      });
    }
  }, [isEditMode, product, reset]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (isEditMode && id) {
        await updateProduct.mutateAsync({
          id,
          productData: data,
        });
        toast.success("Product updated successfully!");
      } else {
        await createProduct.mutateAsync(data);
        toast.success("Product created successfully!");
      }
      navigate("/merchant/dashboard");
    } catch (error: any) {
      console.error("Error saving product:", error);

      // Check if it's an authentication error
      if (error.response && error.response.status === 401) {
        toast.error("Authentication failed. Please log in again.");
        // Redirect will be handled by the interceptor
      } else {
        toast.error(
          `Failed to ${isEditMode ? "update" : "create"} product: ${
            error.response?.data?.message || "Please try again"
          }`
        );
      }
    }
  };

  if (isEditMode && isLoadingProduct) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => navigate("/merchant/dashboard")}
          sx={{ mb: 2 }}
        >
          Back to Dashboard
        </Button>
        <Typography variant="h4" component="h1" fontWeight="bold">
          {isEditMode ? "Edit Product" : "Add New Product"}
        </Typography>
      </Box>

      <Card elevation={3} sx={{ borderRadius: 2 }}>
        <CardContent sx={{ p: 4 }}>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit as any)}
            sx={{ display: "flex", flexDirection: "column", gap: 3 }}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(12, 1fr)",
                gap: 3,
              }}
            >
              <Box sx={{ gridColumn: "span 12" }}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Product Name"
                      fullWidth
                      error={!!errors.name}
                      helperText={errors.name?.message}
                      required
                    />
                  )}
                />
              </Box>

              <Box sx={{ gridColumn: "span 12" }}>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Description"
                      fullWidth
                      multiline
                      rows={4}
                      error={!!errors.description}
                      helperText={errors.description?.message}
                      required
                    />
                  )}
                />
              </Box>

              <Box sx={{ gridColumn: { xs: "span 12", sm: "span 6" } }}>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.category} required>
                      <InputLabel>Category</InputLabel>
                      <Select {...field} label="Category">
                        <MenuItem value="">
                          <em>Select a category</em>
                        </MenuItem>
                        {categories.map((category) => (
                          <MenuItem key={category} value={category}>
                            {category}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.category && (
                        <Typography variant="caption" color="error">
                          {errors.category.message}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Box>

              <Box sx={{ gridColumn: { xs: "span 12", sm: "span 6" } }}>
                <Controller
                  name="subcategory"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Subcategory (Optional)"
                      fullWidth
                      error={!!errors.subcategory}
                      helperText={errors.subcategory?.message}
                    />
                  )}
                />
              </Box>

              <Box sx={{ gridColumn: { xs: "span 12", sm: "span 6" } }}>
                <Controller
                  name="price"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Price ($)"
                      type="number"
                      inputProps={{ min: 0, step: "0.01" }}
                      fullWidth
                      error={!!errors.price}
                      helperText={errors.price?.message}
                      required
                    />
                  )}
                />
              </Box>

              <Box sx={{ gridColumn: { xs: "span 12", sm: "span 6" } }}>
                <Controller
                  name="location"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel>Location (Optional)</InputLabel>
                      <Select {...field} label="Location (Optional)">
                        <MenuItem value="">
                          <em>Select a location</em>
                        </MenuItem>
                        {locations.map((location) => (
                          <MenuItem key={location} value={location}>
                            {location}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Box>

              <Box sx={{ gridColumn: "span 12" }}>
                <Controller
                  name="imageURL"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Image URL (Optional)"
                      fullWidth
                      error={!!errors.imageURL}
                      helperText={
                        errors.imageURL?.message ||
                        "Link to an image of your product"
                      }
                    />
                  )}
                />
              </Box>
            </Box>

            <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
              <Button
                type="button"
                variant="outlined"
                onClick={() => navigate("/merchant/dashboard")}
                sx={{ mr: 2 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<Save />}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <CircularProgress size={24} sx={{ mr: 1 }} />
                    Saving...
                  </>
                ) : isEditMode ? (
                  "Update Product"
                ) : (
                  "Create Product"
                )}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default AddEditProduct;
