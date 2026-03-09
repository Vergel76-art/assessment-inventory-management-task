import { handleCrudOperation, apiResponse } from '@/utils/api';

const LEAD_TIME_DAYS = 7;
const VELOCITY_WINDOW_DAYS = 30;

const calculateTransferVelocity = (productId, transfers) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - VELOCITY_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  
  const recentTransfers = transfers.filter(t => {
    if (t.productId !== productId || t.status !== 'completed') return false;
    const transferDate = new Date(t.completedAt);
    return transferDate >= thirtyDaysAgo;
  });
  
  if (recentTransfers.length === 0) return 0;
  
  const totalQuantity = recentTransfers.reduce((sum, t) => sum + t.quantity, 0);
  return totalQuantity / VELOCITY_WINDOW_DAYS;
};

const calculateReorderQuantity = (currentStock, reorderPoint, velocity) => {
  if (currentStock >= reorderPoint) return 0;
  
  const leadTimeConsumption = velocity * LEAD_TIME_DAYS;
  const safetyStock = reorderPoint * 0.15;
  
  const recommendedQuantity = (reorderPoint * 1.5) - currentStock + leadTimeConsumption + safetyStock;
  
  return Math.ceil(Math.max(recommendedQuantity, reorderPoint));
};

const categorizeStockStatus = (currentStock, reorderPoint) => {
  const criticalThreshold = reorderPoint * 0.25;
  const lowThreshold = reorderPoint * 0.75;
  const overstock = reorderPoint * 2;
  
  if (currentStock <= 0) return 'critical';
  if (currentStock < criticalThreshold) return 'critical';
  if (currentStock < lowThreshold) return 'low';
  if (currentStock > overstock) return 'in stock';
  return 'adequate';
};

const generateAlerts = () => {
  try {
    const products = handleCrudOperation.getAll('products.json');
    const stock = handleCrudOperation.getAll('stock.json');
    const transfers = handleCrudOperation.getAll('transfers.json') || [];
    
    const alerts = products.map(product => {
      const productStock = stock.filter(s => s.productId === product.id);
      const totalQuantity = productStock.reduce((sum, s) => sum + s.quantity, 0);
      
      const velocity = calculateTransferVelocity(product.id, transfers);
      const reorderQuantity = calculateReorderQuantity(totalQuantity, product.reorderPoint, velocity);
      const status = categorizeStockStatus(totalQuantity, product.reorderPoint);
      
      return {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        currentStock: totalQuantity,
        reorderPoint: product.reorderPoint,
        status,
        velocity: parseFloat(velocity.toFixed(2)),
        recommendedReorderQuantity: reorderQuantity,
        needsReorder: status === 'critical' || status === 'low',
        generatedAt: new Date().toISOString(),
      };
    });
    
    return alerts;
  } catch (error) {
    console.error('Alert generation error:', error);
    throw error;
  }
};

export default function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const alerts = generateAlerts();
      apiResponse(res, 200, alerts);
    } else if (req.method === 'POST') {
      const alert = generateAlerts();
      handleCrudOperation.create('alerts.json', {
        alerts,
        generatedAt: new Date().toISOString(),
      });
      apiResponse(res, 201, alert);
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Alerts API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}
