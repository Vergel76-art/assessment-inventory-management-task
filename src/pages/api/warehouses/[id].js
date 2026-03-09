import { handleCrudOperation, sanitizeWarehouseData, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  const { id } = req.query;
  
  try {
    if (req.method === 'GET') {
      const warehouse = handleCrudOperation.getById('warehouses.json', id);
      if (warehouse) {
        apiResponse(res, 200, warehouse);
      } else {
        apiResponse(res, 404, { message: 'Warehouse not found' });
      }
    } else if (req.method === 'PUT') {
      const sanitized = sanitizeWarehouseData(req.body);
      const updated = handleCrudOperation.update('warehouses.json', id, sanitized);
      if (updated) {
        apiResponse(res, 200, updated);
      } else {
        apiResponse(res, 404, { message: 'Warehouse not found' });
      }
    } else if (req.method === 'DELETE') {
      const deleted = handleCrudOperation.delete('warehouses.json', id);
      if (deleted) {
        res.status(204).end();
      } else {
        apiResponse(res, 404, { message: 'Warehouse not found' });
      }
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Warehouses API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}

