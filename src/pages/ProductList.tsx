import { ExitToApp, FilterList, Sort } from "@mui/icons-material";
import {
  AppBar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Slider,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProducts } from "../services/product.hooks";
import { useAuth } from "../store";
import { Product } from "../types";

// Product filters type
type Filters = {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

const ProductList: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<Filters>({});
  const { data: products, isLoading, error } = useProducts(filters);
  const { logout } = useAuth();

  // Filter options
  const categories = ["Fashion", "Electronics", "Home", "Books"];
  const locations = ["New York", "Los Angeles", "Chicago", "Houston"];
  const sortOptions = [
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "name_asc", label: "Name: A to Z" },
    { value: "name_desc", label: "Name: Z to A" },
  ];

  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);

  // Handle filter changes
  const handleCategoryChange = (event: SelectChangeEvent) => {
    const value = event.target.value;
    setFilters({ ...filters, category: value || undefined });
  };

  const handleLocationChange = (event: SelectChangeEvent) => {
    const value = event.target.value;
    setFilters({ ...filters, location: value || undefined });
  };

  const handleSortChange = (event: SelectChangeEvent) => {
    const value = event.target.value;
    if (!value) {
      const { sortBy, sortOrder, ...rest } = filters;
      setFilters(rest);
      return;
    }

    const [sortBy, sortOrder] = value.split("_");
    setFilters({
      ...filters,
      sortBy,
      sortOrder: sortOrder as "asc" | "desc",
    });
  };

  const handlePriceChange = (_event: Event, newValue: number | number[]) => {
    const [min, max] = newValue as number[];
    setPriceRange([min, max]);
  };

  const applyPriceFilter = () => {
    setFilters({
      ...filters,
      minPrice: priceRange[0] || undefined,
      maxPrice: priceRange[1] || undefined,
    });
  };

  const resetFilters = () => {
    setFilters({});
    setPriceRange([0, 1000]);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AppBar position="static" sx={{ mb: 4 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Product List
          </Typography>
          <Button color="inherit" onClick={logout} startIcon={<ExitToApp />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Products
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Browse our collection of products
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Filters sidebar */}
        <Box
          sx={{
            flex: { xs: "1 1 100%", md: "0 0 calc(25% - 12px)" },
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography
                variant="h6"
                component="h2"
                sx={{ display: "flex", alignItems: "center" }}
              >
                <FilterList sx={{ mr: 1 }} /> Filters
              </Typography>
              <Button size="small" onClick={resetFilters}>
                Reset
              </Button>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ mb: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={filters.category || ""}
                  label="Category"
                  onChange={handleCategoryChange}
                >
                  <MenuItem value="">All Categories</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Price Range
              </Typography>
              <Slider
                value={priceRange}
                onChange={handlePriceChange}
                valueLabelDisplay="auto"
                min={0}
                max={1000}
                step={10}
              />
              <Box
                sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}
              >
                <Typography variant="caption" color="text.secondary">
                  ${priceRange[0]}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  ${priceRange[1]}
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                fullWidth
                onClick={applyPriceFilter}
                sx={{ mt: 1 }}
              >
                Apply
              </Button>
            </Box>

            <Box sx={{ mb: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Location</InputLabel>
                <Select
                  value={filters.location || ""}
                  label="Location"
                  onChange={handleLocationChange}
                >
                  <MenuItem value="">All Locations</MenuItem>
                  {locations.map((location) => (
                    <MenuItem key={location} value={location}>
                      {location}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ mb: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={
                    filters.sortBy && filters.sortOrder
                      ? `${filters.sortBy}_${filters.sortOrder}`
                      : ""
                  }
                  label="Sort By"
                  onChange={handleSortChange}
                  startAdornment={<Sort sx={{ mr: 1, ml: -0.5 }} />}
                >
                  <MenuItem value="">Default</MenuItem>
                  {sortOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Paper>
        </Box>

        {/* Product grid */}
        <Box
          sx={{
            flex: { xs: "1 1 100%", md: "0 0 calc(75% - 12px)" },
            display: "flex",
            flexDirection: "column",
          }}
        >
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography variant="h5" color="error" gutterBottom>
                Error loading products
              </Typography>
              <Button
                variant="contained"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </Box>
          ) : !products || products.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography variant="h5" gutterBottom>
                No products found
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Try adjusting your filters or check back later.
              </Typography>
              <Button variant="contained" onClick={resetFilters}>
                Reset Filters
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              {products.map((product: Product) => (
                <Box
                  key={product._id}
                  sx={{
                    flex: {
                      xs: "1 1 100%",
                      sm: "1 1 calc(50% - 12px)",
                      md: "1 1 calc(33.333% - 12px)",
                    },
                    display: "flex",
                  }}
                >
                  <Card
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      width: "100%",
                    }}
                  >
                    <CardActionArea
                      onClick={() => navigate(`/products/${product._id}`)}
                      sx={{
                        flexGrow: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "stretch",
                      }}
                    >
                      {product.imageURL ? (
                        <CardMedia
                          component="img"
                          height="180"
                          image={product.imageURL}
                          alt={product.name}
                        />
                      ) : (
                        <Box
                          sx={{
                            height: 180,
                            bgcolor: "grey.200",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            No image
                          </Typography>
                        </Box>
                      )}
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" component="h2" noWrap>
                          {product.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            mb: 1,
                          }}
                        >
                          {product.description}
                        </Typography>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          spacing={1}
                          sx={{ mt: 2 }}
                        >
                          <Typography
                            variant="h6"
                            component="p"
                            fontWeight="bold"
                            color="success.main"
                          >
                            ${product.price.toFixed(2)}
                          </Typography>
                          {product.category && (
                            <Chip
                              label={product.category}
                              size="small"
                              sx={{ height: 24 }}
                            />
                          )}
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default ProductList;
