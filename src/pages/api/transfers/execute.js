import { handleCrudOperation, apiResponse } from '@/utils/api';

const executeTransferWithAtomicity = (transferId) => {
  try {
    const transfers = handleCrudOperation.getAll('transfers.json');
    const transfer = transfers.find(t => t.id === transferId);
    
    if (!transfer) {
      throw new Error('Transfer not found');
    }
    
    if (transfer.status === 'completed') {
      throw new Error('Transfer already completed');
    }
    
    const stock = handleCrudOperation.getAll('stock.json');
    
    const sourceStock = stock.find(
      s => s.productId === transfer.productId && s.warehouseId === transfer.sourceWarehouseId
    );
    
    if (!sourceStock || sourceStock.quantity < transfer.quantity) {
      throw new Error('Insufficient stock in source warehouse');
    }
    
    let destinationStock = stock.find(
      s => s.productId === transfer.productId && s.warehouseId === transfer.destinationWarehouseId
    );
    
    const sourceIndex = stock.findIndex(s => s.id === sourceStock.id);
    
    stock[sourceIndex].quantity -= transfer.quantity;
    
    if (destinationStock) {
      const destIndex = stock.findIndex(s => s.id === destinationStock.id);
      stock[destIndex].quantity += transfer.quantity;
    } else {
      const maxId = Math.max(...stock.map(s => s.id));
      stock.push({
        id: maxId + 1,
        productId: transfer.productId,
        warehouseId: transfer.destinationWarehouseId,
        quantity: transfer.quantity,
      });
    }
    
    handleCrudOperation.update('transfers.json', transferId, {
      ...transfer,
      status: 'completed',
      completedAt: new Date().toISOString(),
    });
    
    const filePath = require('path').join(process.cwd(), 'data', 'stock.json');
    const fs = require('fs');
    fs.writeFileSync(filePath, JSON.stringify(stock, null, 2), 'utf-8');
    
    return { success: true, transfer };
  } catch (error) {
    throw error;
  }
};

export default function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const { transferId } = req.body;
      
      if (!transferId) {
        return apiResponse(res, 400, { message: 'transferId is required' });
      }
      
      const result = executeTransferWithAtomicity(transferId);
      apiResponse(res, 200, result);
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Transfer execution error:', error);
    apiResponse(res, 400, { message: error.message });
  }
}
