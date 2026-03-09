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
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import Header from '@/components/Header';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    setLoading(true);
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setError(null);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  };

  const handleClickOpen = (id) => {
    setSelectedProductId(id);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedProductId(null);
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/products/${selectedProductId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setProducts(products.filter((product) => product.id !== selectedProductId));
        handleClose();
      }
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedProducts = filteredProducts.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <>
      <Header activeHref="/products" />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 1 }}>
            Products
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Manage all products in your inventory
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
                All Products ({filteredProducts.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                component={Link}
                href="/products/add"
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
                Add Product
              </Button>
            </Box>

            <TextField
              placeholder="Search by product name or SKU..."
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
                          SKU
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Name
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Category
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Unit Cost
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Reorder Point
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#333' }}>
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedProducts.map((product) => (
                        <TableRow
                          key={product.id}
                          sx={{
                            borderBottom: '1px solid #e8e8e8',
                            '&:hover': {
                              backgroundColor: '#f5f5f5',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            },
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <TableCell sx={{ fontWeight: 600, color: '#1976d2' }}>
                            {product.sku}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>
                            {product.name}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={product.category}
                              size="small"
                              sx={{
                                backgroundColor: '#e3f2fd',
                                color: '#1976d2',
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            ${parseFloat(product.unitCost).toFixed(2)}
                          </TableCell>
                          <TableCell align="right">
                            {product.reorderPoint}
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              color="primary"
                              component={Link}
                              href={`/products/edit/${product.id}`}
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
                              onClick={() => handleClickOpen(product.id)}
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
                      {filteredProducts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                            <Typography color="textSecondary">
                              {searchTerm ? 'No products found matching your search.' : 'No products available.'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
                {filteredProducts.length > 0 && (
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={filteredProducts.length}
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
          <DialogTitle>Delete Product</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete this product? This action cannot be undone.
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

