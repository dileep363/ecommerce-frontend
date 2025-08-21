import { Add, Delete, Edit, Store, Visibility } from "@mui/icons-material";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  useDeleteProduct,
  useMerchantProducts,
} from "../services/product.hooks";
import { useAuth } from "../store/index";
import { Product } from "../types";

const MerchantDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: products, isLoading, error, refetch } = useMerchantProducts();
  const deleteProduct = useDeleteProduct();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const openDeleteDialog = (id: string) => {
    setProductToDelete(id);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setProductToDelete(null);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      await deleteProduct.mutateAsync(productToDelete);
      toast.success("Product deleted successfully");
      closeDeleteDialog();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product. Please try again.");
      closeDeleteDialog();
    }
  };

  const handleRetry = () => {
    refetch();
  };

  if (isLoading) {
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
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Merchant Dashboard
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Hello, {user?.email}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            component={Link}
            to="/"
            startIcon={<Store />}
          >
            View Store
          </Button>
          <Button
            variant="contained"
            color="success"
            component={Link}
            to="/merchant/product/add"
            startIcon={<Add />}
          >
            Add New Product
          </Button>
        </Stack>
      </Box>

      <Paper elevation={2} sx={{ borderRadius: 2, overflow: "hidden" }}>
        <Box
          sx={{
            bgcolor: "background.paper",
            p: 3,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Typography variant="h5" component="h2">
            Your Products
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your product listings
          </Typography>
        </Box>

        {!products || products.length === 0 ? (
          <Box sx={{ p: 8, textAlign: "center" }}>
            <Typography variant="h6" paragraph>
              You don't have any products yet
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Start selling by adding your first product.
            </Typography>
            <Button
              variant="contained"
              component={Link}
              to="/merchant/product/add"
              size="large"
              startIcon={<Add />}
            >
              Add Your First Product
            </Button>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((product: Product) => (
                  <TableRow key={product._id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Avatar
                          src={product.imageURL}
                          alt={product.name}
                          variant="rounded"
                          sx={{ width: 50, height: 50, mr: 2 }}
                        >
                          {product.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">
                            {product.name}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: "vertical",
                              maxWidth: 300,
                            }}
                          >
                            {product.description}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Stack direction="column" spacing={1}>
                        {product.category && (
                          <Chip label={product.category} size="small" />
                        )}
                        {product.subcategory && (
                          <Chip
                            label={product.subcategory}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" fontWeight="medium">
                        ${product.price.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>{product.location || "N/A"}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="View Product">
                        <IconButton
                          color="primary"
                          onClick={() => navigate(`/products/${product._id}`)}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Product">
                        <IconButton
                          color="secondary"
                          onClick={() =>
                            navigate(`/merchant/product/edit/${product._id}`)
                          }
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Product">
                        <IconButton
                          color="error"
                          onClick={() => openDeleteDialog(product._id)}
                          disabled={deleteProduct.isLoading}
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Confirmation Dialog for Delete */}
      <Dialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Confirm Product Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this product? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleDeleteProduct}
            color="error"
            variant="contained"
            disabled={deleteProduct.isLoading}
            autoFocus
          >
            {deleteProduct.isLoading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MerchantDashboard;
