import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Chip,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  TablePagination,
  InputAdornment,
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import RefreshIcon from '@mui/icons-material/Refresh';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import SearchIcon from '@mui/icons-material/Search';
import Header from '@/components/Header';  const statusColors = {
    critical: '#d32f2f',
    low: '#f57c00',
    adequate: '#388e3c',
    'in stock': '#1976d2',
  };

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [leadTime, setLeadTime] = useState(7);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/alerts');
      if (!response.ok) throw new Error('Failed to fetch alerts');
      const data = await response.json();
      setAlerts(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError(err.message);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchAlerts();
    } finally {
      setRefreshing(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const criticalAlerts = alerts.filter(a => a.status === 'critical');
  const lowAlerts = alerts.filter(a => a.status === 'low');
  const adequateAlerts = alerts.filter(a => a.status === 'adequate');
  const inStockAlerts = alerts.filter(a => a.status === 'in stock');

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Header activeHref="/alerts" />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 1 }}>
              Inventory Alerts & Reorder System
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Real-time stock status monitoring with intelligent reorder recommendations
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 1.5,
              px: 3,
              py: 1,
              boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5568d3 0%, #6a3f94 100%)',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
              },
              '&:disabled': {
                background: '#ccc',
                color: '#666',
              },
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh Alerts'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)', 
              color: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              borderRadius: 2,
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(211, 47, 47, 0.3)',
                transform: 'translateY(-2px)',
              },
            }}>
              <CardContent>
                <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500 }}>Critical</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                  {criticalAlerts.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #f57c00 0%, #e65100 100%)', 
              color: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              borderRadius: 2,
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(245, 124, 0, 0.3)',
                transform: 'translateY(-2px)',
              },
            }}>
              <CardContent>
                <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500 }}>Low Stock</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                  {lowAlerts.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)', 
              color: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              borderRadius: 2,
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(56, 142, 60, 0.3)',
                transform: 'translateY(-2px)',
              },
            }}>
              <CardContent>
                <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500 }}>Adequate</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                  {adequateAlerts.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)', 
              color: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              borderRadius: 2,
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(25, 118, 210, 0.3)',
                transform: 'translateY(-2px)',
              },
            }}>
              <CardContent>
                <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500 }}>In Stock</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                  {inStockAlerts.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card sx={{ mb: 4, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <WarningIcon sx={{ mr: 1, color: '#d32f2f', fontSize: 28 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Critical & Low Stock Items ({criticalAlerts.length + lowAlerts.length})
                </Typography>
              </Box>
              <TextField
                placeholder="Search by SKU or name..."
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
                  width: 250,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    backgroundColor: '#f9f9f9',
                  },
                }}
              />
            </Box>

            {criticalAlerts.length + lowAlerts.length > 0 ? (
              <>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                        <TableCell sx={{ fontWeight: 600, color: '#333' }}><strong>SKU</strong></TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#333' }}><strong>Product Name</strong></TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: '#333' }}><strong>Current Stock</strong></TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: '#333' }}><strong>Reorder Point</strong></TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: '#333' }}><strong>Velocity (units/day)</strong></TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: '#333' }}><strong>Recommended Order</strong></TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600, color: '#333' }}><strong>Status</strong></TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600, color: '#333' }}><strong>Action</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {[...criticalAlerts, ...lowAlerts]
                        .filter(alert => 
                          alert.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          alert.productName.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map(alert => (
                        <TableRow key={alert.productId} hover sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                          <TableCell sx={{ fontWeight: 500 }}>{alert.sku}</TableCell>
                          <TableCell>{alert.productName}</TableCell>
                          <TableCell align="right" sx={{ color: statusColors[alert.status], fontWeight: 600 }}>
                            {alert.currentStock}
                          </TableCell>
                          <TableCell align="right">{alert.reorderPoint}</TableCell>
                          <TableCell align="right">{alert.velocity}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            {alert.recommendedReorderQuantity}
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={alert.status}
                              size="small"
                              sx={{
                                backgroundColor: statusColors[alert.status],
                                color: 'white',
                                fontWeight: 600,
                                borderRadius: 1,
                              }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => {
                                setSelectedAlert(alert);
                                setOpenDialog(true);
                              }}
                              sx={{
                                borderColor: '#667eea',
                                color: '#667eea',
                                '&:hover': {
                                  backgroundColor: '#667eea',
                                  color: 'white',
                                  borderColor: '#667eea',
                                },
                              }}
                            >
                              Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  component="div"
                  count={[...criticalAlerts, ...lowAlerts].filter(alert => 
                    alert.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    alert.productName.toLowerCase().includes(searchTerm.toLowerCase())
                  ).length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  sx={{ borderTop: '1px solid #eee' }}
                />
              </>
            ) : (
              <Typography color="textSecondary" sx={{ py: 3, textAlign: 'center' }}>
                No critical or low stock items. Inventory levels are healthy. ✓
              </Typography>
            )}
          </CardContent>
        </Card>

        <Card sx={{ mb: 4, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <TrendingDownIcon sx={{ mr: 1, color: '#1976d2', fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                All Products Status
              </Typography>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                    <TableCell sx={{ fontWeight: 600, color: '#333' }}><strong>SKU</strong></TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#333' }}><strong>Product Name</strong></TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#333' }}><strong>Stock</strong></TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#333' }}><strong>Reorder Point</strong></TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#333' }}><strong>Velocity</strong></TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600, color: '#333' }}><strong>Status</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alerts
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map(alert => (
                    <TableRow key={alert.productId} hover sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                      <TableCell sx={{ fontWeight: 500 }}>{alert.sku}</TableCell>
                      <TableCell>{alert.productName}</TableCell>
                      <TableCell align="right">{alert.currentStock}</TableCell>
                      <TableCell align="right">{alert.reorderPoint}</TableCell>
                      <TableCell align="right">{alert.velocity}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={alert.status}
                          size="small"
                          sx={{
                            backgroundColor: statusColors[alert.status],
                            color: 'white',
                            fontWeight: 600,
                            borderRadius: 1,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={alerts.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ borderTop: '1px solid #eee' }}
            />
          </CardContent>
        </Card>
      </Container>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600, fontSize: 18, backgroundColor: '#f8f9fa', borderBottom: '1px solid #eee' }}>
          Reorder Details & Recommendations
        </DialogTitle>
        <DialogContent>
          {selectedAlert && (
            <Box sx={{ py: 3 }}>
              <Alert severity={selectedAlert.status === 'critical' ? 'error' : 'warning'} sx={{ mb: 2, borderRadius: 1.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Status: {selectedAlert.status.toUpperCase()}
                </Typography>
              </Alert>

              <Box sx={{ mb: 3, backgroundColor: '#f9f9f9', p: 2, borderRadius: 1.5 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Product:</strong> {selectedAlert.productName} ({selectedAlert.sku})
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Current Stock:</strong> {selectedAlert.currentStock} units
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Reorder Point:</strong> {selectedAlert.reorderPoint} units
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Transfer Velocity:</strong> {selectedAlert.velocity} units/day
                </Typography>
                <Typography variant="body2">
                  <strong>Lead Time:</strong> 7 days (configurable)
                </Typography>
              </Box>

              <Box sx={{ backgroundColor: '#f0f4ff', p: 2.5, borderRadius: 1.5, mb: 2, border: '1px solid #e3f2fd' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#1976d2' }}>
                  Recommended Reorder Quantity:
                </Typography>
                <Typography variant="h4" sx={{ color: '#1976d2', fontWeight: 700 }}>
                  {selectedAlert.recommendedReorderQuantity} units
                </Typography>
              </Box>

              <Typography variant="caption" color="textSecondary" display="block" sx={{ mb: 3 }}>
                This formula factors in current stock, reorder point, transfer velocity, and lead time to ensure optimal inventory levels and prevent stockouts.
              </Typography>

              <Button
                fullWidth
                variant="contained"
                component={Link}
                href="/transfers"
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  py: 1.2,
                  boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f94 100%)',
                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                  },
                }}
              >
                Create Transfer
              </Button>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid #eee', p: 2 }}>
          <Button onClick={() => setOpenDialog(false)} sx={{ color: '#666' }}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
