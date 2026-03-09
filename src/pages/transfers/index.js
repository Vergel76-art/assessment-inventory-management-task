import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Chip,
  MenuItem,
  TablePagination,
  InputAdornment,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HistoryIcon from '@mui/icons-material/History';
import SearchIcon from '@mui/icons-material/Search';
import Header from '@/components/Header';

export default function Transfers() {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [formData, setFormData] = useState({
    sourceWarehouseId: '',
    destinationWarehouseId: '',
    productId: '',
    quantity: '',
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [productsRes, warehousesRes, transfersRes] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/warehouses').then(r => r.json()),
        fetch('/api/transfers').then(r => r.json()),
      ]);
      setProducts(productsRes);
      setWarehouses(warehousesRes);
      setTransfers(transfersRes || []);
      setError(null);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown';
  };

  const getWarehouseName = (warehouseId) => {
    const warehouse = warehouses.find(w => w.id === warehouseId);
    return warehouse ? warehouse.name : 'Unknown';
  };

  const filteredTransfers = transfers.filter(transfer => {
    const productName = getProductName(transfer.productId).toLowerCase();
    const sourceWarehouse = getWarehouseName(transfer.sourceWarehouseId).toLowerCase();
    const destWarehouse = getWarehouseName(transfer.destinationWarehouseId).toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    return productName.includes(searchLower) || 
           sourceWarehouse.includes(searchLower) || 
           destWarehouse.includes(searchLower);
  });

  const paginatedTransfers = filteredTransfers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const validateTransfer = () => {
    if (!formData.sourceWarehouseId || !formData.destinationWarehouseId || !formData.productId || !formData.quantity) {
      setError('All fields are required');
      return false;
    }

    if (formData.sourceWarehouseId === formData.destinationWarehouseId) {
      setError('Source and destination warehouses must be different');
      return false;
    }

    if (parseInt(formData.quantity) <= 0) {
      setError('Quantity must be greater than 0');
      return false;
    }

    return true;
  };

  const handleCreateTransfer = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!validateTransfer()) return;

    try {
      setSubmitting(true);
      const response = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceWarehouseId: parseInt(formData.sourceWarehouseId),
          destinationWarehouseId: parseInt(formData.destinationWarehouseId),
          productId: parseInt(formData.productId),
          quantity: parseInt(formData.quantity),
          status: 'pending',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create transfer');
      }

      const newTransfer = await response.json();
      setTransfers([newTransfer, ...transfers]);
      setFormData({
        sourceWarehouseId: '',
        destinationWarehouseId: '',
        productId: '',
        quantity: '',
      });
      setSuccess('Transfer created successfully. Execute it from the history section.');
    } catch (err) {
      setError(err.message || 'Failed to create transfer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExecuteTransfer = async (transferId) => {
    try {
      setError(null);
      const response = await fetch('/api/transfers/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transferId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to execute transfer');
      }

      setSuccess('Transfer executed successfully');
      await fetchInitialData();
      setOpenDialog(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
      <Header activeHref="/transfers" />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 1 }}>
            Stock Transfers
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Manage inventory movements between warehouses
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 2 }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <SendIcon sx={{ mr: 1, color: '#667eea' }} />
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#333' }}>
                    Create New Transfer
                  </Typography>
                </Box>

                <Box component="form" onSubmit={handleCreateTransfer} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  <TextField
                    select
                    label="Source Warehouse"
                    name="sourceWarehouseId"
                    value={formData.sourceWarehouseId}
                    onChange={handleInputChange}
                    error={!!formErrors.sourceWarehouseId}
                    helperText={formErrors.sourceWarehouseId}
                    fullWidth
                    required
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
                    }}
                  >
                    <MenuItem value="">Select warehouse</MenuItem>
                    {warehouses.map(w => (
                      <MenuItem key={w.id} value={w.id}>
                        {w.name} ({w.code})
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    select
                    label="Destination Warehouse"
                    name="destinationWarehouseId"
                    value={formData.destinationWarehouseId}
                    onChange={handleInputChange}
                    error={!!formErrors.destinationWarehouseId}
                    helperText={formErrors.destinationWarehouseId}
                    fullWidth
                    required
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
                    }}
                  >
                    <MenuItem value="">Select warehouse</MenuItem>
                    {warehouses.map(w => (
                      <MenuItem key={w.id} value={w.id}>
                        {w.name} ({w.code})
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    select
                    label="Product"
                    name="productId"
                    value={formData.productId}
                    onChange={handleInputChange}
                    error={!!formErrors.productId}
                    helperText={formErrors.productId}
                    fullWidth
                    required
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
                    }}
                  >
                    <MenuItem value="">Select product</MenuItem>
                    {products.map(p => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name} ({p.sku})
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    label="Quantity"
                    name="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    error={!!formErrors.quantity}
                    helperText={formErrors.quantity}
                    fullWidth
                    required
                    size="small"
                    inputProps={{ min: 1 }}
                    placeholder="e.g., 50"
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
                    }}
                  />

                  <Button
                    variant="contained"
                    fullWidth
                    type="submit"
                    disabled={submitting}
                    startIcon={<SendIcon />}
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      textTransform: 'none',
                      fontWeight: 600,
                      py: 1.2,
                      borderRadius: 1.5,
                      mt: 2,
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                      },
                      '&:disabled': {
                        background: '#ccc',
                      },
                    }}
                  >
                    {submitting ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
                    {submitting ? 'Creating...' : 'Create Transfer'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={7}>
            <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 2 }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <HistoryIcon sx={{ mr: 1, color: '#667eea' }} />
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#333' }}>
                    Transfer History ({filteredTransfers.length})
                  </Typography>
                </Box>

                <TextField
                  placeholder="Search by product, source, or destination warehouse..."
                  variant="outlined"
                  size="small"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(0);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#999', mr: 1 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 3,
                    width: '100%',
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
                  }}
                />

                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{
                        backgroundColor: '#f8f9fa',
                        borderBottom: '2px solid #e0e0e0',
                      }}>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Product
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          From
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          To
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Qty
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Status
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Action
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedTransfers.length > 0 ? (
                        paginatedTransfers.map(transfer => (
                          <TableRow
                            key={transfer.id}
                            sx={{
                              borderBottom: '1px solid #e8e8e8',
                              '&:hover': {
                                backgroundColor: '#f5f5f5',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                              },
                              transition: 'all 0.2s ease',
                            }}
                          >
                            <TableCell sx={{ fontWeight: 600, color: '#667eea', fontSize: '0.875rem' }}>
                              {getProductName(transfer.productId)}
                            </TableCell>
                            <TableCell sx={{ fontSize: '0.875rem' }}>
                              {getWarehouseName(transfer.sourceWarehouseId)}
                            </TableCell>
                            <TableCell sx={{ fontSize: '0.875rem' }}>
                              {getWarehouseName(transfer.destinationWarehouseId)}
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.875rem' }}>
                              {transfer.quantity}
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={transfer.status}
                                size="small"
                                sx={{
                                  backgroundColor: transfer.status === 'completed' ? '#e8f5e9' : '#fff3e0',
                                  color: transfer.status === 'completed' ? '#388e3c' : '#f57c00',
                                  fontWeight: 600,
                                  fontSize: '0.75rem',
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              {transfer.status === 'pending' && (
                                <Button
                                  size="small"
                                  variant="contained"
                                  onClick={() => {
                                    setSelectedTransfer(transfer);
                                    setOpenDialog(true);
                                  }}
                                  sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    fontSize: '0.75rem',
                                    py: 0.5,
                                    px: 1.5,
                                    borderRadius: 1,
                                    '&:hover': {
                                      boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
                                    },
                                  }}
                                  startIcon={<CheckCircleIcon fontSize="small" />}
                                >
                                  Execute
                                </Button>
                              )}
                              {transfer.status === 'completed' && (
                                <Chip
                                  label="Completed"
                                  size="small"
                                  icon={<CheckCircleIcon />}
                                  sx={{
                                    backgroundColor: '#e8f5e9',
                                    color: '#388e3c',
                                    fontWeight: 600,
                                  }}
                                />
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                            <Typography color="textSecondary">
                              {searchTerm ? 'No transfers found matching your search.' : 'No transfers yet'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
                {filteredTransfers.length > 0 && (
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={filteredTransfers.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    sx={{
                      borderTop: '1px solid #e0e0e0',
                      '& .MuiTablePagination-toolbar': {
                        py: 1.5,
                      },
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#333' }}>Confirm Transfer Execution</DialogTitle>
        <DialogContent>
          {selectedTransfer && (
            <Box sx={{ py: 2 }}>
              <Typography variant="body2" sx={{ mb: 1.5 }}>
                <strong style={{ color: '#333' }}>Product:</strong> <span style={{ color: '#667eea', fontWeight: 600 }}>{getProductName(selectedTransfer.productId)}</span>
              </Typography>
              <Typography variant="body2" sx={{ mb: 1.5 }}>
                <strong style={{ color: '#333' }}>From:</strong> {getWarehouseName(selectedTransfer.sourceWarehouseId)}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1.5 }}>
                <strong style={{ color: '#333' }}>To:</strong> {getWarehouseName(selectedTransfer.destinationWarehouseId)}
              </Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong style={{ color: '#333' }}>Quantity:</strong> <span style={{ fontWeight: 700 }}>{selectedTransfer.quantity} units</span>
              </Typography>
              <Alert severity="info" sx={{ mt: 2, borderRadius: 1.5 }}>
                This action will deduct stock from source and add to destination warehouse immediately.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button 
            onClick={() => setOpenDialog(false)}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              color: '#666',
              borderColor: '#ddd',
              '&:hover': {
                borderColor: '#999',
                backgroundColor: '#f9f9f9',
              },
            }}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={() => handleExecuteTransfer(selectedTransfer.id)}
            variant="contained"
            startIcon={<CheckCircleIcon />}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 1.5,
              '&:hover': {
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
              },
            }}
          >
            Confirm & Execute
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
