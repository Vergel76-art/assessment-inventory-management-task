import { useState } from 'react';
import Link from 'next/link';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ProductionQuantityLimitsIcon from '@mui/icons-material/ProductionQuantityLimits';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import WarningIcon from '@mui/icons-material/Warning';

const navItems = [
  { label: 'Dashboard', href: '/', icon: DashboardIcon },
  { label: 'Products', href: '/products', icon: ProductionQuantityLimitsIcon },
  { label: 'Warehouses', href: '/warehouses', icon: WarehouseIcon },
  { label: 'Stock', href: '/stock', icon: LocalShippingIcon },
  { label: 'Transfers', href: '/transfers', icon: SwapHorizIcon },
  { label: 'Alerts', href: '/alerts', icon: WarningIcon },
];

export default function Header({ activeHref }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const drawer = (
    <Box sx={{ width: 250 }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <InventoryIcon sx={{ fontSize: 28 }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            GreenSupply
          </Typography>
        </Box>
        <IconButton onClick={handleDrawerToggle}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />
      <List>
        {navItems.map(item => {
          const IconComponent = item.icon;
          return (
            <ListItem key={item.href} disablePadding>
              <ListItemButton
                component={Link}
                href={item.href}
                selected={activeHref === item.href}
                onClick={() => setMobileOpen(false)}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(42, 82, 152, 0.1)',
                    borderLeft: '4px solid #2a5298',
                    paddingLeft: '12px',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: activeHref === item.href ? '#2a5298' : 'inherit' }}>
                  <IconComponent />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="static" sx={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}>
        <Toolbar>
          <InventoryIcon sx={{ mr: 2, fontSize: 28 }} />
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ flexGrow: 1, fontWeight: 600, letterSpacing: 0.5 }}
          >
            GreenSupply Inventory
          </Typography>
          
          {/* Desktop Navigation */}
          <Box sx={{ display: { xs: 'none', lg: 'flex' }, gap: 0.5 }}>
            {navItems.map(item => {
              const IconComponent = item.icon;
              return (
                <Button
                  key={item.href}
                  color="inherit"
                  component={Link}
                  href={item.href}
                  startIcon={<IconComponent sx={{ fontSize: 20 }} />}
                  sx={{
                    borderBottom: activeHref === item.href ? '3px solid white' : 'none',
                    pb: 0.5,
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    '&:hover': {
                      opacity: 0.8,
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          {/* Mobile & Tablet Menu Button */}
          <IconButton
            color="inherit"
            onClick={handleDrawerToggle}
            sx={{ display: { xs: 'flex', lg: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Mobile & Tablet Drawer */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        sx={{ display: { xs: 'block', lg: 'none' } }}
      >
        {drawer}
      </Drawer>
    </>
  );
}
