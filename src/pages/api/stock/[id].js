import { handleCrudOperation, sanitizeStockData, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  const { id } = req.query;
  
  try {
    if (req.method === 'GET') {
      const stockItem = handleCrudOperation.getById('stock.json', id);
      if (stockItem) {
        apiResponse(res, 200, stockItem);
      } else {
        apiResponse(res, 404, { message: 'Stock item not found' });
      }
    } else if (req.method === 'PUT') {
      const sanitized = sanitizeStockData(req.body);
      const updated = handleCrudOperation.update('stock.json', id, sanitized);
      if (updated) {
        apiResponse(res, 200, updated);
      } else {
        apiResponse(res, 404, { message: 'Stock item not found' });
      }
    } else if (req.method === 'DELETE') {
      const deleted = handleCrudOperation.delete('stock.json', id);
      if (deleted) {
        res.status(204).end();
      } else {
        apiResponse(res, 404, { message: 'Stock item not found' });
      }
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Stock API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}

