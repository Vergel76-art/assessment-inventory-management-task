import { handleCrudOperation, sanitizeStockData, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const stock = handleCrudOperation.getAll('stock.json');
      apiResponse(res, 200, stock);
    } else if (req.method === 'POST') {
      const sanitized = sanitizeStockData(req.body);
      const newStock = handleCrudOperation.create('stock.json', sanitized);
      apiResponse(res, 201, newStock);
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Stock API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}

