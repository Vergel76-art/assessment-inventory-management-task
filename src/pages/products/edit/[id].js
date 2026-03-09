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
  CircularProgress,
  Grid,
  Alert,
  InputAdornment,
  Divider,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/Header';

export default function EditProduct() {
  const [product, setProduct] = useState({
    sku: '',
    name: '',
    category: '',
    unitCost: '',
    reorderPoint: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (id) {
      fetch(`/api/products/${id}`)
        .then((res) => res.json())
        .then((data) => {
          setProduct(data);
          setLoading(false);
        });
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!product.sku.trim()) {
      newErrors.sku = 'SKU is required';
    } else if (product.sku.trim().length < 2) {
      newErrors.sku = 'SKU must be at least 2 characters';
    }

    if (!product.name.trim()) {
      newErrors.name = 'Product name is required';
    } else if (product.name.trim().length < 3) {
      newErrors.name = 'Product name must be at least 3 characters';
    }

    if (!product.category.trim()) {
      newErrors.category = 'Category is required';
    }

    if (!product.unitCost) {
      newErrors.unitCost = 'Unit cost is required';
    } else if (parseFloat(product.unitCost) < 0) {
      newErrors.unitCost = 'Unit cost must be positive';
    }

    if (!product.reorderPoint) {
      newErrors.reorderPoint = 'Reorder point is required';
    } else if (parseInt(product.reorderPoint) < 0) {
      newErrors.reorderPoint = 'Reorder point must be positive';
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
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...product,
          unitCost: parseFloat(product.unitCost),
          reorderPoint: parseInt(product.reorderPoint),
        }),
      });

      if (res.ok) {
        setSuccessMessage('Product updated successfully! Redirecting...');
        setTimeout(() => {
          router.push('/products');
        }, 1500);
      } else {
        const errorData = await res.json();
        setErrors({ submit: errorData.message || 'Failed to update product' });
      }
    } catch (error) {
      setErrors({ submit: error.message || 'An error occurred' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header activeHref="/products" />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress />
        </Box>
      </>
    );
  }

  return (
    <>
      <Header activeHref="/products" />

      <Container maxWidth="md" sx={{ py: 4, mb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            component={Link}
            href="/products"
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
            Back to Products
          </Button>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
            Edit Product
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Update product details and inventory settings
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
                    Product Information
                  </Typography>

                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        required
                        fullWidth
                        label="SKU"
                        name="sku"
                        value={product.sku}
                        onChange={handleChange}
                        error={!!errors.sku}
                        helperText={errors.sku}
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

                    <Grid item xs={12} sm={6}>
                      <TextField
                        required
                        fullWidth
                        label="Product Name"
                        name="name"
                        value={product.name}
                        onChange={handleChange}
                        error={!!errors.name}
                        helperText={errors.name}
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

                    <Grid item xs={12}>
                      <TextField
                        required
                        fullWidth
                        label="Category"
                        name="category"
                        value={product.category}
                        onChange={handleChange}
                        error={!!errors.category}
                        helperText={errors.category}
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

                    <Divider sx={{ my: 1 }} />

                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        mt: 2,
                        mb: 1,
                        color: '#333',
                        width: '100%',
                      }}
                    >
                      Pricing & Inventory
                    </Typography>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        required
                        fullWidth
                        label="Unit Cost"
                        name="unitCost"
                        type="number"
                        inputProps={{ step: '0.01', min: '0' }}
                        value={product.unitCost}
                        onChange={handleChange}
                        error={!!errors.unitCost}
                        helperText={errors.unitCost}
                        variant="outlined"
                        size="small"
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              $
                            </InputAdornment>
                          ),
                        }}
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

                    <Grid item xs={12} sm={6}>
                      <TextField
                        required
                        fullWidth
                        label="Reorder Point"
                        name="reorderPoint"
                        type="number"
                        inputProps={{ min: '0' }}
                        value={product.reorderPoint}
                        onChange={handleChange}
                        error={!!errors.reorderPoint}
                        helperText={errors.reorderPoint}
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
                          'Update Product'
                        )}
                      </Button>
                      <Button
                        variant="outlined"
                        component={Link}
                        href="/products"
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
                      Edit Carefully
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Changes to SKU and pricing will affect inventory calculations.
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Reorder Point
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Adjust this to better manage stock levels and trigger alerts.
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Unit Cost
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Updates to unit cost will recalculate total inventory value.
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Validation
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      All fields are required. Check for errors before saving.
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

