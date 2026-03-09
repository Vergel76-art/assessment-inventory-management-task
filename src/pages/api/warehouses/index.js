import { handleCrudOperation, sanitizeWarehouseData, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const warehouses = handleCrudOperation.getAll('warehouses.json');
      apiResponse(res, 200, warehouses);
    } else if (req.method === 'POST') {
      const sanitized = sanitizeWarehouseData(req.body);
      const newWarehouse = handleCrudOperation.create('warehouses.json', sanitized);
      apiResponse(res, 201, newWarehouse);
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Warehouses API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}

