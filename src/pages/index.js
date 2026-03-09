import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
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
  InputAdornment,
  LinearProgress,
  IconButton,
  Collapse,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TablePagination,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import Header from '@/components/Header';
import { useInventoryData } from '@/utils/hooks';

export default function Dashboard() {
  const { products, warehouses, stock, loading, error, calculateTotalValue, getProductTotalStock } = useInventoryData();
  const [alerts, setAlerts] = useState(null);
  const [transfers, setTransfers] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedChart, setSelectedChart] = useState('warehouse');

  useEffect(() => {
    if (!loading && products.length > 0) {
      fetch('/api/alerts').then(res => res.json()).then(setAlerts);
      fetch('/api/transfers').then(res => res.json()).then(setTransfers);
    }
  }, [loading, products.length]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Typography color="error">Error loading dashboard: {error}</Typography>
      </Box>
    );
  }

  const totalValue = calculateTotalValue();
  const lowStockCount = (alerts || []).filter(a => a.needsReorder).length;

  const warehouseDistribution = warehouses.map(warehouse => {
    const warehouseStock = stock.filter(s => s.warehouseId === warehouse.id);
    const value = warehouseStock.reduce((sum, s) => {
      const product = products.find(p => p.id === s.productId);
      return sum + (product ? parseFloat(product.unitCost) * s.quantity : 0);
    }, 0);
    return {
      name: warehouse.name.substring(0, 15),
      value: parseFloat(value.toFixed(2)),
      count: warehouseStock.length,
    };
  });

  const categorizeStatus = (currentStock, reorderPoint) => {
    const criticalThreshold = reorderPoint * 0.25;
    const lowThreshold = reorderPoint * 0.75;
    const overstockThreshold = reorderPoint * 2;
    
    if (currentStock <= 0) return 'critical';
    if (currentStock < criticalThreshold) return 'critical';
    if (currentStock < lowThreshold) return 'low';
    if (currentStock > overstockThreshold) return 'in stock';
    return 'adequate';
  };

  const stockStatusData = products.reduce((acc, product) => {
    const totalQty = getProductTotalStock(product.id);
    const status = categorizeStatus(totalQty, product.reorderPoint);
    const existing = acc.find(a => a.name === status);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ name: status, count: 1 });
    }
    return acc;
  }, []);

  const categoryDistribution = products.reduce((acc, product) => {
    const totalQty = getProductTotalStock(product.id);
    const value = parseFloat(product.unitCost) * totalQty;
    const existing = acc.find(a => a.name === product.category);
    if (existing) {
      existing.value += value;
      existing.count += 1;
    } else {
      acc.push({ name: product.category, value: value, count: 1 });
    }
    return acc;
  }, []);

  const statusColors = {
    critical: '#d32f2f',
    low: '#f57c00',
    adequate: '#388e3c',
    'in stock': '#1976d2',
  };

  const topLowStockProducts = (alerts || [])
    .filter(a => a.needsReorder)
    .sort((a, b) => a.currentStock - b.currentStock)
    .slice(0, 5);

  // Filter and sort products
  const filteredProducts = products.filter(product => {
    const totalQty = getProductTotalStock(product.id);
    const status = categorizeStatus(totalQty, product.reorderPoint);
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const aQty = getProductTotalStock(a.id);
    const bQty = getProductTotalStock(b.id);
    let aVal, bVal;

    switch(sortConfig.key) {
      case 'stock':
        aVal = aQty;
        bVal = bQty;
        break;
      case 'value':
        aVal = parseFloat(a.unitCost) * aQty;
        bVal = parseFloat(b.unitCost) * bQty;
        break;
      case 'reorderPoint':
        aVal = a.reorderPoint;
        bVal = b.reorderPoint;
        break;
      default:
        aVal = a.name;
        bVal = b.name;
    }

    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    });
  };

  const toggleRowExpand = (productId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(productId)) {
      newExpanded.delete(productId);
    } else {
      newExpanded.add(productId);
    }
    setExpandedRows(newExpanded);
  };

  const getWarehouseDistributionForProduct = (productId) => {
    return warehouses.map(warehouse => {
      const stockEntry = stock.find(s => s.productId === productId && s.warehouseId === warehouse.id);
      return {
        warehouse: warehouse.name,
        quantity: stockEntry ? stockEntry.quantity : 0,
      };
    });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    setExpandedRows(new Set()); // Reset expanded rows when changing pages
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to first page when changing rows per page
  };

  // Apply pagination to sorted products
  const paginatedProducts = sortedProducts.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Calculate KPIs
  const totalProductCount = products.length;
  const totalUnits = products.reduce((sum, p) => sum + getProductTotalStock(p.id), 0);
  const avgInventoryValue = totalProductCount > 0 ? totalValue / totalProductCount : 0;
  const criticalCount = stockStatusData.find(s => s.name === 'critical')?.count || 0;
  const lowCount = stockStatusData.find(s => s.name === 'low')?.count || 0;
  const healthyCount = (stockStatusData.find(s => s.name === 'adequate')?.count || 0) + 
                       (stockStatusData.find(s => s.name === 'in stock')?.count || 0);
  const inventoryHealth = totalProductCount > 0 ? ((healthyCount / totalProductCount) * 100).toFixed(1) : 0;

  // Top value products
  const topValueProducts = [...products]
    .map(p => ({
      ...p,
      totalQty: getProductTotalStock(p.id),
      value: parseFloat(p.unitCost) * getProductTotalStock(p.id)
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Warehouse utilization
  const warehouseUtilization = warehouses.map(w => {
    const warehouseStockCount = stock.filter(s => s.warehouseId === w.id).length;
    const warehouseValue = stock
      .filter(s => s.warehouseId === w.id)
      .reduce((sum, s) => {
        const product = products.find(p => p.id === s.productId);
        return sum + (product ? parseFloat(product.unitCost) * s.quantity : 0);
      }, 0);
    return {
      name: w.name,
      products: warehouseStockCount,
      value: warehouseValue,
      utilization: totalProductCount > 0 ? ((warehouseStockCount / totalProductCount) * 100).toFixed(1) : 0,
    };
  });

  // Recent transfers (last 5)
  const recentTransfers = transfers 
    ? [...transfers]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5)
        .map(t => {
          const product = products.find(p => p.id === t.productId);
          const sourceWarehouse = warehouses.find(w => w.id === t.sourceWarehouseId);
          const destWarehouse = warehouses.find(w => w.id === t.destinationWarehouseId);
          return {
            ...t,
            productName: product?.name || 'Unknown',
            sourceName: sourceWarehouse?.name || 'Unknown',
            destName: destWarehouse?.name || 'Unknown',
          };
        })
    : [];

  // Calculate stock by category with percentage
  const categoryStats = categoryDistribution.map(cat => {
    const categoryProducts = products.filter(p => p.category === cat.name);
    const totalUnitsInCategory = categoryProducts.reduce((sum, p) => sum + getProductTotalStock(p.id), 0);
    return {
      ...cat,
      units: totalUnitsInCategory,
      percentage: totalUnits > 0 ? ((totalUnitsInCategory / totalUnits) * 100).toFixed(1) : 0,
    };
  });

  // Stock age analysis - products with longest current stock
  const stockAgeAnalysis = products
    .map(p => ({
      ...p,
      totalQty: getProductTotalStock(p.id),
      value: parseFloat(p.unitCost) * getProductTotalStock(p.id),
      status: categorizeStatus(getProductTotalStock(p.id), p.reorderPoint),
    }))
    .filter(p => p.totalQty > 0)
    .sort((a, b) => b.totalQty - a.totalQty)
    .slice(0, 5);

  return (
    <>
      <Header activeHref="/" />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 1 }}>
            Dashboard
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Real-time inventory insights and analytics for GreenSupply Co
          </Typography>
        </Box>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>Total Inventory Value</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                      ${totalValue.toFixed(2)}
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 32, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>Active Products</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                      {products.length}
                    </Typography>
                  </Box>
                  <CheckCircleIcon sx={{ fontSize: 32, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>Warehouse Locations</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                      {warehouses.length}
                    </Typography>
                  </Box>
                  <CheckCircleIcon sx={{ fontSize: 32, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>Items Needing Reorder</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                      {lowStockCount}
                    </Typography>
                  </Box>
                  <WarningIcon sx={{ fontSize: 32, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Critical Stock Alerts */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Critical Stock Alerts
            </Typography>
            {topLowStockProducts.length > 0 ? (
              <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
                {topLowStockProducts.map((product) => (
                  <Box
                    key={product.productId}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 1.5,
                      borderBottom: '1px solid #eee',
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {product.productName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {product.sku}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', mr: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {product.currentStock} units
                      </Typography>
                      <Typography variant="caption" color="error">
                        Need {product.recommendedReorderQuantity}
                      </Typography>
                    </Box>
                    <Chip
                      label={product.status}
                      size="small"
                      sx={{
                        backgroundColor: statusColors[product.status] || '#999',
                        color: 'white',
                        fontWeight: 500,
                      }}
                    />
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="textSecondary" sx={{ py: 2 }}>
                No critical alerts at this time. Inventory levels are healthy.
              </Typography>
            )}
          </CardContent>
        </Card>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Analytics & Charts
                  </Typography>
                  <FormControl sx={{ minWidth: 300 }}>
                    <Select
                      value={selectedChart}
                      onChange={(e) => setSelectedChart(e.target.value)}
                      sx={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: 1,
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#ddd',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#667eea',
                        },
                      }}
                    >
                      <MenuItem value="warehouse">Inventory Value by Warehouse</MenuItem>
                      <MenuItem value="status">Stock Status Distribution</MenuItem>
                      <MenuItem value="category">Product Value by Category</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                {/* Inventory Value by Warehouse Chart */}
                {selectedChart === 'warehouse' && (
                  <Box>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={warehouseDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => `$${value.toFixed(0)}`} />
                        <Bar dataKey="value" fill="#667eea" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                )}

                {/* Stock Status Distribution Chart */}
                {selectedChart === 'status' && (
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <ResponsiveContainer width="100%" height={400}>
                      <PieChart>
                        <Pie
                          data={stockStatusData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, count }) => `${name}: ${count}`}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {stockStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={statusColors[entry.name] || '#999'} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                )}

                {/* Product Value by Category Chart */}
                {selectedChart === 'category' && (
                  <Box>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={categoryDistribution} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip formatter={(value) => `$${value.toFixed(0)}`} />
                        <Bar dataKey="value" fill="#f5576c" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  Recent Stock Transfers
                </Typography>
                {recentTransfers.length > 0 ? (
                  <Box sx={{ maxHeight: 350, overflowY: 'auto' }}>
                    {recentTransfers.map((transfer, idx) => (
                      <Box
                        key={transfer.id}
                        sx={{
                          py: 1.5,
                          px: 1,
                          borderBottom: '1px solid #eee',
                          borderRadius: 1,
                          '&:hover': { backgroundColor: '#f5f5f5' }
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, flex: 1 }}>
                            {transfer.productName}
                          </Typography>
                          <Chip 
                            label={transfer.status} 
                            size="small"
                            sx={{
                              backgroundColor: transfer.status === 'completed' ? '#4caf50' : '#ff9800',
                              color: 'white',
                              fontWeight: 600,
                              fontSize: '0.7rem'
                            }}
                          />
                        </Box>
                        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.3 }}>
                          {transfer.sourceName} → {transfer.destName}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: '#1976d2' }}>
                            {transfer.quantity} units
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {new Date(transfer.timestamp).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="textSecondary" sx={{ py: 2 }}>
                    No recent transfers
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Complete Inventory Overview
              </Typography>
              <TextField
                size="small"
                placeholder="Search by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#999' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 250 }}
              />
              {lowStockCount > 0 && (
                <Button
                  variant="outlined"
                  size="small"
                  component={Link}
                  href="/alerts"
                >
                  View All Alerts
                </Button>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
                {['all', 'critical', 'low', 'adequate', 'in stock'].map(status => (
                  <Chip
                    key={status}
                    label={status === 'all' ? 'All' : status}
                    onClick={() => setStatusFilter(status)}
                    variant={statusFilter === status ? 'filled' : 'outlined'}
                    size="small"
                    sx={{
                      backgroundColor: statusFilter === status ? (statusColors[status] || '#999') : 'transparent',
                      color: statusFilter === status ? 'white' : 'inherit',
                      cursor: 'pointer',
                      fontWeight: 500,
                    }}
                  />
                ))}
              </Box>

            <TableContainer sx={{ borderRadius: 1, overflow: 'auto', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                    <TableCell sx={{ width: 50, fontWeight: 700 }}></TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 150 }}>Product</TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 100 }}>SKU</TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 100 }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 120, textAlign: 'right' }}>Stock</TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 100, textAlign: 'right' }}>Reorder</TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 100, textAlign: 'right' }}>Value</TableCell>
                    <TableCell sx={{ fontWeight: 700, minWidth: 100, textAlign: 'center' }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedProducts.map((product, idx) => {
                    const totalQty = getProductTotalStock(product.id);
                    const status = categorizeStatus(totalQty, product.reorderPoint);
                    const value = parseFloat(product.unitCost) * totalQty;
                    const stockPercentage = Math.min((totalQty / product.reorderPoint) * 100, 100);
                    const isExpanded = expandedRows.has(product.id);
                    const warehouseDistribution = getWarehouseDistributionForProduct(product.id);

                    return [
                      <TableRow key={`row-${product.id}`} sx={{ '&:hover': { backgroundColor: '#fafafa' }, transition: 'all 0.2s ease' }}>
                        <TableCell sx={{ width: 50 }}>
                          <IconButton size="small" onClick={() => toggleRowExpand(product.id)}>
                            {isExpanded ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                          </IconButton>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#333' }}>{product.name}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#666' }}>{product.sku}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell sx={{ textAlign: 'right' }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.3 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>{totalQty}</Typography>
                            <LinearProgress 
                              variant="determinate" 
                              value={stockPercentage}
                              sx={{
                                width: 50,
                                height: 5,
                                borderRadius: 1,
                                backgroundColor: '#e0e0e0',
                                '& .MuiLinearProgress-bar': {
                                  backgroundColor: stockPercentage > 100 ? '#4caf50' : 
                                                   stockPercentage > 75 ? '#2196f3' :
                                                   stockPercentage > 25 ? '#ff9800' : '#f44336',
                                  borderRadius: 1,
                                }
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'right', fontSize: '0.9rem' }}>{product.reorderPoint}</TableCell>
                        <TableCell sx={{ textAlign: 'right', fontWeight: 600, color: '#1976d2', fontSize: '0.9rem' }}>${value.toFixed(2)}</TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <Chip
                            label={status}
                            size="small"
                            sx={{
                              backgroundColor: statusColors[status] || '#999',
                              color: 'white',
                              fontWeight: 600,
                              fontSize: '0.75rem'
                            }}
                          />
                        </TableCell>
                      </TableRow>,
                      isExpanded && (
                        <TableRow key={`expand-${product.id}`} sx={{ backgroundColor: '#fafafa' }}>
                          <TableCell colSpan={8} sx={{ paddingY: 2, paddingX: 2, border: 'none' }}>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
                                Warehouse Distribution
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                {warehouseDistribution.map((dist, idx) => (
                                  <Box key={idx} sx={{ flex: '1 1 140px', p: 1.5, backgroundColor: 'white', border: '1px solid #e0e0e0', borderRadius: 1 }}>
                                    <Typography variant="caption" sx={{ fontSize: '0.75rem', color: '#999', fontWeight: 600, display: 'block' }}>
                                      {dist.warehouse}
                                    </Typography>
                                    <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#1976d2', mt: 0.5 }}>
                                      {dist.quantity}
                                    </Typography>
                                    <Box sx={{ mt: 1, height: 4, backgroundColor: '#e0e0e0', borderRadius: 0.5, overflow: 'hidden' }}>
                                      <Box sx={{ 
                                        height: '100%', 
                                        backgroundColor: '#667eea',
                                        width: totalQty > 0 ? `${(dist.quantity / totalQty) * 100}%` : '0%',
                                        transition: 'width 0.3s ease'
                                      }} />
                                    </Box>
                                  </Box>
                                ))}
                              </Box>
                            </Box>
                          </TableCell>
                        </TableRow>
                      )
                    ].filter(Boolean);
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={sortedProducts.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ 
                display: 'flex', 
                justifyContent: 'flex-end', 
                mt: 2,
                '& .MuiTablePagination-toolbar': {
                  paddingRight: 0,
                }
              }}
            />
          </CardContent>
        </Card>
      </Container>
    </>
  );
}

