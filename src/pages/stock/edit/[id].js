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
  CircularProgress,
  Grid,
  Alert,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/Header';

export default function EditStock() {
  const [stock, setStock] = useState({
    productId: '',
    warehouseId: '',
    quantity: '',
  });
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (id) {
      Promise.all([
        fetch(`/api/stock/${id}`).then(res => res.json()),
        fetch('/api/products').then(res => res.json()),
        fetch('/api/warehouses').then(res => res.json()),
      ]).then(([stockData, productsData, warehousesData]) => {
        setStock(stockData);
        setProducts(productsData);
        setWarehouses(warehousesData);
        setLoading(false);
      });
    }
  }, [id]);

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

    setSubmitting(true);
    try {
      const res = await fetch(`/api/stock/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: parseInt(stock.productId),
          warehouseId: parseInt(stock.warehouseId),
          quantity: parseInt(stock.quantity),
        }),
      });

      if (res.ok) {
        setSuccessMessage('Stock record updated successfully! Redirecting...');
        setTimeout(() => {
          router.push('/stock');
        }, 1500);
      } else {
        const errorData = await res.json();
        setErrors({ submit: errorData.message || 'Failed to update stock' });
      }
    } catch (error) {
      setErrors({ submit: error.message || 'An error occurred' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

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
            Edit Stock Record
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Update stock quantity and warehouse location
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

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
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
                          startIcon={<SaveIcon />}
                          disabled={submitting}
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
                          {submitting ? (
                            <>
                              <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
                              Updating...
                            </>
                          ) : (
                            'Update Stock'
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
                        Product & Warehouse
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        These fields determine the stock location. Select carefully to ensure accurate tracking.
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                        Update Quantity
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Change the quantity to reflect the current stock level. This updates your inventory immediately.
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                        Validation
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        All fields are required. Quantity must be a positive number.
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Container>
    </>
  );
}

