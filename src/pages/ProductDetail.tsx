import { ArrowBack, Edit, LocationOn } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useProduct } from "../services/product.hooks";
import { useAuth } from "../store/index";

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: product, isLoading, error } = useProduct(id || "");

  if (isLoading) {
    return (
      <Container sx={{ textAlign: "center", py: 6 }}>
        <Typography variant="h5">Loading product details...</Typography>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container sx={{ textAlign: "center", py: 6 }}>
        <Typography variant="h5" color="error" sx={{ mb: 2 }}>
          Error loading product details.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => navigate("/")}
        >
          Return to Products
        </Button>
      </Container>
    );
  }

  const isMerchantOwner =
    user?.role === "merchant" && user?.id === product.merchantId;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Card sx={{ overflow: "hidden", boxShadow: 3, borderRadius: 2 }}>
        <Box
          sx={{ display: "flex", flexDirection: { xs: "column", md: "row" } }}
        >
          <Box sx={{ width: { xs: "100%", md: "50%" }, display: "flex" }}>
            {product.imageURL ? (
              <CardMedia
                component="img"
                image={product.imageURL}
                alt={product.name}
                sx={{
                  height: { xs: 300, md: "100%" },
                  objectFit: "cover",
                }}
              />
            ) : (
              <Box
                sx={{
                  height: { xs: 300, md: "100%" },
                  bgcolor: "grey.200",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                }}
              >
                <Typography variant="body1" color="text.secondary">
                  No image available
                </Typography>
              </Box>
            )}
          </Box>

          <Box
            sx={{
              width: { xs: "100%", md: "50%" },
              display: "flex",
              flexDirection: "column",
            }}
          >
            <CardContent sx={{ p: 4, height: "100%" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  mb: 2,
                }}
              >
                <Box>
                  <Typography variant="h4" component="h1" gutterBottom>
                    {product.name}
                  </Typography>
                  {product.category && (
                    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                      <Chip label={product.category} size="small" />
                      {product.subcategory && (
                        <Chip label={product.subcategory} size="small" />
                      )}
                    </Stack>
                  )}
                </Box>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  ${product.price.toFixed(2)}
                </Typography>
              </Box>

              {product.location && (
                <Box
                  sx={{
                    mt: 2,
                    display: "flex",
                    alignItems: "center",
                    color: "text.secondary",
                  }}
                >
                  <LocationOn fontSize="small" sx={{ mr: 0.5 }} />
                  <Typography variant="body2">{product.location}</Typography>
                </Box>
              )}

              <Divider sx={{ my: 3 }} />

              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {product.description}
                </Typography>
              </Box>

              <Box sx={{ mt: 4 }}>
                <Stack direction="row" spacing={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    startIcon={<ArrowBack />}
                    onClick={() => navigate("/")}
                  >
                    Back to Products
                  </Button>

                  {isMerchantOwner && (
                    <Button
                      variant="contained"
                      color="secondary"
                      startIcon={<Edit />}
                      onClick={() =>
                        navigate(`/merchant/product/edit/${product._id}`)
                      }
                    >
                      Edit Product
                    </Button>
                  )}
                </Stack>
              </Box>
            </CardContent>
          </Box>
        </Box>
      </Card>
    </Container>
  );
};

export default ProductDetail;
