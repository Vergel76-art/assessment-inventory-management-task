import { handleCrudOperation, sanitizeProductData, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  const { id } = req.query;
  
  try {
    if (req.method === 'GET') {
      const product = handleCrudOperation.getById('products.json', id);
      if (product) {
        apiResponse(res, 200, product);
      } else {
        apiResponse(res, 404, { message: 'Product not found' });
      }
    } else if (req.method === 'PUT') {
      const sanitized = sanitizeProductData(req.body);
      const updated = handleCrudOperation.update('products.json', id, sanitized);
      if (updated) {
        apiResponse(res, 200, updated);
      } else {
        apiResponse(res, 404, { message: 'Product not found' });
      }
    } else if (req.method === 'DELETE') {
      const deleted = handleCrudOperation.delete('products.json', id);
      if (deleted) {
        res.status(204).end();
      } else {
        apiResponse(res, 404, { message: 'Product not found' });
      }
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Product API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}

