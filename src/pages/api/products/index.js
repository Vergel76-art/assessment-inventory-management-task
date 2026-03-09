import { handleCrudOperation, sanitizeProductData, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const products = handleCrudOperation.getAll('products.json');
      apiResponse(res, 200, products);
    } else if (req.method === 'POST') {
      const sanitized = sanitizeProductData(req.body);
      const newProduct = handleCrudOperation.create('products.json', sanitized);
      apiResponse(res, 201, newProduct);
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Products API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}

