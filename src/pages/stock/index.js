import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Container,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Box,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
  TablePagination,
  TextField,
  InputAdornment,
  LinearProgress,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import Header from '@/components/Header';

export default function Stock() {
  const [stock, setStock] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedStockId, setSelectedStockId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/stock').then(res => res.json()),
      fetch('/api/products').then(res => res.json()),
      fetch('/api/warehouses').then(res => res.json()),
    ]).then(([stockData, productsData, warehousesData]) => {
      setStock(stockData);
      setProducts(productsData);
      setWarehouses(warehousesData);
      setError(null);
    }).catch((err) => {
      setError(err.message);
    }).finally(() => setLoading(false));
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? `${product.name} (${product.sku})` : 'Unknown';
  };

  const getWarehouseName = (warehouseId) => {
    const warehouse = warehouses.find(w => w.id === warehouseId);
    return warehouse ? `${warehouse.name} (${warehouse.code})` : 'Unknown';
  };

  const handleClickOpen = (id) => {
    setSelectedStockId(id);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedStockId(null);
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/stock/${selectedStockId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setStock(stock.filter((item) => item.id !== selectedStockId));
        handleClose();
      }
    } catch (error) {
      console.error('Error deleting stock:', error);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredStock = stock.filter((item) =>
    getProductName(item.productId).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getWarehouseName(item.warehouseId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedStock = filteredStock.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <>
      <Header activeHref="/stock" />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 1 }}>
            Stock Levels
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Monitor and manage inventory stock across all warehouses
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Card sx={{ mb: 4, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Stock Records ({filteredStock.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                component={Link}
                href="/stock/add"
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  textTransform: 'none',
                  fontWeight: 600,
                  py: 1,
                  px: 3,
                  borderRadius: 1.5,
                  '&:hover': {
                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                  },
                }}
              >
                Add Stock Record
              </Button>
            </Box>

            <TextField
              placeholder="Search by product name, SKU, warehouse name or code..."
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

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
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
                          Warehouse
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Quantity
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedStock.map((item) => (
                        <TableRow
                          key={item.id}
                          sx={{
                            borderBottom: '1px solid #e8e8e8',
                            '&:hover': {
                              backgroundColor: '#f5f5f5',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            },
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <TableCell sx={{ fontWeight: 600 }}>
                            {getProductName(item.productId)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={getWarehouseName(item.warehouseId)}
                              size="small"
                              sx={{
                                backgroundColor: '#e8f5e9',
                                color: '#388e3c',
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: '#1976d2' }}>
                            {item.quantity}
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              color="primary"
                              component={Link}
                              href={`/stock/edit/${item.id}`}
                              size="small"
                              sx={{
                                '&:hover': {
                                  backgroundColor: '#e3f2fd',
                                },
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => handleClickOpen(item.id)}
                              size="small"
                              sx={{
                                '&:hover': {
                                  backgroundColor: '#ffebee',
                                },
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredStock.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                            <Typography color="textSecondary">
                              {searchTerm ? 'No stock records found matching your search.' : 'No stock records available.'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
                {filteredStock.length > 0 && (
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={filteredStock.length}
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
              </>
            )}
          </CardContent>
        </Card>

        <Dialog open={open} onClose={handleClose}>
          <DialogTitle>Delete Stock Record</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete this stock record? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} color="primary">
              Cancel
            </Button>
            <Button onClick={handleDelete} color="error" autoFocus>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}

