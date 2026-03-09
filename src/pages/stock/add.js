import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Card,
  CardContent,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/Header';

export default function AddStock() {
  const [stock, setStock] = useState({
    productId: '',
    warehouseId: '',
    quantity: '',
  });
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/warehouses').then(res => res.json()),
    ]).then(([productsData, warehousesData]) => {
      setProducts(productsData);
      setWarehouses(warehousesData);
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStock({ ...stock, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!stock.productId) {
      newErrors.productId = 'Product is required';
    }

    if (!stock.warehouseId) {
      newErrors.warehouseId = 'Warehouse is required';
    }

    if (!stock.quantity) {
      newErrors.quantity = 'Quantity is required';
    } else if (parseInt(stock.quantity) < 0) {
      newErrors.quantity = 'Quantity must be positive';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: parseInt(stock.productId),
          warehouseId: parseInt(stock.warehouseId),
          quantity: parseInt(stock.quantity),
        }),
      });

      if (res.ok) {
        setSuccessMessage('Stock record added successfully! Redirecting...');
        setTimeout(() => {
          router.push('/stock');
        }, 1500);
      } else {
        const errorData = await res.json();
        setErrors({ submit: errorData.message || 'Failed to add stock' });
      }
    } catch (error) {
      setErrors({ submit: error.message || 'An error occurred' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header activeHref="/stock" />

      <Container maxWidth="md" sx={{ py: 4, mb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            component={Link}
            href="/stock"
            sx={{
              textTransform: 'none',
              color: '#667eea',
              fontWeight: 600,
              mb: 2,
              '&:hover': {
                backgroundColor: 'transparent',
                textDecoration: 'underline',
              },
            }}
          >
            Back to Stock
          </Button>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
            Add Stock Record
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Create a new stock entry for a product in a warehouse
          </Typography>
        </Box>

        {successMessage && (
          <Alert
            severity="success"
            sx={{
              mb: 3,
              borderRadius: 1.5,
              backgroundColor: '#e8f5e9',
              color: '#2e7d32',
              fontWeight: 600,
            }}
          >
            {successMessage}
          </Alert>
        )}

        {errors.submit && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 1.5,
              backgroundColor: '#ffebee',
              color: '#c62828',
              fontWeight: 600,
            }}
            onClose={() => setErrors({ ...errors, submit: '' })}
          >
            {errors.submit}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 2 }}>
              <CardContent sx={{ p: 4 }}>
                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      mb: 3,
                      color: '#333',
                    }}
                  >
                    Stock Information
                  </Typography>

                  <Grid container spacing={2.5}>
                    <Grid item xs={12}>
                      <TextField
                        required
                        fullWidth
                        select
                        label="Product"
                        name="productId"
                        value={stock.productId}
                        onChange={handleChange}
                        error={!!errors.productId}
                        helperText={errors.productId}
                        variant="outlined"
                        size="small"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                            backgroundColor: '#f9f9f9',
                            '&:hover': {
                              backgroundColor: '#fff',
                            },
                            '&.Mui-focused': {
                              backgroundColor: '#fff',
                              '& fieldset': {
                                borderColor: '#667eea',
                              },
                            },
                          },
                          '& .MuiOutlinedInput-input': {
                            fontSize: '0.9rem',
                          },
                        }}
                      >
                        <MenuItem value="">
                          <em>Select a product</em>
                        </MenuItem>
                        {products.map((product) => (
                          <MenuItem key={product.id} value={product.id}>
                            {product.name} ({product.sku})
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        required
                        fullWidth
                        select
                        label="Warehouse"
                        name="warehouseId"
                        value={stock.warehouseId}
                        onChange={handleChange}
                        error={!!errors.warehouseId}
                        helperText={errors.warehouseId}
                        variant="outlined"
                        size="small"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                            backgroundColor: '#f9f9f9',
                            '&:hover': {
                              backgroundColor: '#fff',
                            },
                            '&.Mui-focused': {
                              backgroundColor: '#fff',
                              '& fieldset': {
                                borderColor: '#667eea',
                              },
                            },
                          },
                          '& .MuiOutlinedInput-input': {
                            fontSize: '0.9rem',
                          },
                        }}
                      >
                        <MenuItem value="">
                          <em>Select a warehouse</em>
                        </MenuItem>
                        {warehouses.map((warehouse) => (
                          <MenuItem key={warehouse.id} value={warehouse.id}>
                            {warehouse.name} ({warehouse.code})
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        required
                        fullWidth
                        label="Quantity"
                        name="quantity"
                        type="number"
                        inputProps={{ min: '0' }}
                        placeholder="e.g., 100"
                        value={stock.quantity}
                        onChange={handleChange}
                        error={!!errors.quantity}
                        helperText={errors.quantity}
                        variant="outlined"
                        size="small"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                            backgroundColor: '#f9f9f9',
                            '&:hover': {
                              backgroundColor: '#fff',
                            },
                            '&.Mui-focused': {
                              backgroundColor: '#fff',
                              '& fieldset': {
                                borderColor: '#667eea',
                              },
                            },
                          },
                          '& .MuiOutlinedInput-input': {
                            fontSize: '0.9rem',
                          },
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} sx={{ mt: 3, display: 'flex', gap: 2 }}>
                      <Button
                        type="submit"
                        variant="contained"
                        startIcon={<AddIcon />}
                        disabled={loading}
                        sx={{
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          textTransform: 'none',
                          fontWeight: 600,
                          py: 1.2,
                          px: 3,
                          borderRadius: 1.5,
                          flexGrow: 1,
                          '&:hover': {
                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                          },
                          '&:disabled': {
                            background: '#ccc',
                          },
                        }}
                      >
                        {loading ? (
                          <>
                            <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
                            Adding...
                          </>
                        ) : (
                          'Add Stock'
                        )}
                      </Button>
                      <Button
                        variant="outlined"
                        component={Link}
                        href="/stock"
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          py: 1.2,
                          px: 3,
                          borderRadius: 1.5,
                          borderColor: '#ddd',
                          color: '#666',
                          '&:hover': {
                            borderColor: '#999',
                            backgroundColor: '#f9f9f9',
                          },
                        }}
                      >
                        Cancel
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 2, backgroundColor: '#f8f9fa' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
                  Quick Tips
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Product Selection
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Choose from the available products in your catalog. Each product shows its SKU for easy identification.
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Warehouse Selection
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Select the warehouse where this stock is stored. Each warehouse has a unique code.
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Quantity
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Enter the number of units available. This updates your total inventory count.
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

