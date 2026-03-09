import { useState } from 'react';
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
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StorageIcon from '@mui/icons-material/Storage';
import Header from '@/components/Header';

export default function AddWarehouse() {
  const [warehouse, setWarehouse] = useState({
    name: '',
    location: '',
    code: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setWarehouse({ ...warehouse, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!warehouse.code.trim()) {
      newErrors.code = 'Warehouse code is required';
    } else if (warehouse.code.trim().length < 2) {
      newErrors.code = 'Warehouse code must be at least 2 characters';
    }

    if (!warehouse.name.trim()) {
      newErrors.name = 'Warehouse name is required';
    } else if (warehouse.name.trim().length < 3) {
      newErrors.name = 'Warehouse name must be at least 3 characters';
    }

    if (!warehouse.location.trim()) {
      newErrors.location = 'Location is required';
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
      const res = await fetch('/api/warehouses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(warehouse),
      });

      if (res.ok) {
        setSuccessMessage('Warehouse added successfully! Redirecting...');
        setTimeout(() => {
          router.push('/warehouses');
        }, 1500);
      } else {
        const errorData = await res.json();
        setErrors({ submit: errorData.message || 'Failed to add warehouse' });
      }
    } catch (error) {
      setErrors({ submit: error.message || 'An error occurred' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header activeHref="/warehouses" />

      <Container maxWidth="md" sx={{ py: 4, mb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            component={Link}
            href="/warehouses"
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
            Back to Warehouses
          </Button>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
            Add New Warehouse
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Create a new warehouse location in your inventory system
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
                    Warehouse Information
                  </Typography>

                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        required
                        fullWidth
                        label="Warehouse Code"
                        name="code"
                        placeholder="e.g., WH-EAST"
                        value={warehouse.code}
                        onChange={handleChange}
                        error={!!errors.code}
                        helperText={errors.code}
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
                        label="Warehouse Name"
                        name="name"
                        placeholder="e.g., East Coast Hub"
                        value={warehouse.name}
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
                        label="Location"
                        name="location"
                        placeholder="e.g., New York, NY"
                        value={warehouse.location}
                        onChange={handleChange}
                        error={!!errors.location}
                        helperText={errors.location}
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
                          'Add Warehouse'
                        )}
                      </Button>
                      <Button
                        variant="outlined"
                        component={Link}
                        href="/warehouses"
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
                      Warehouse Code
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Use short, unique identifiers like WH-EAST, WH-WEST, or WH-CENTRAL.
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Warehouse Name
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Descriptive name like "East Coast Hub" or "Central Distribution Center".
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#667eea', mb: 0.5 }}>
                      Location
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      City and state format (e.g., "New York, NY") for easy identification.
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

