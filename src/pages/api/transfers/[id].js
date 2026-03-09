import { handleCrudOperation, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  const { id } = req.query;
  
  try {
    if (req.method === 'GET') {
      const transfer = handleCrudOperation.getById('transfers.json', id);
      if (transfer) {
        apiResponse(res, 200, transfer);
      } else {
        apiResponse(res, 404, { message: 'Transfer not found' });
      }
    } else if (req.method === 'PUT') {
      const updated = handleCrudOperation.update('transfers.json', id, req.body);
      if (updated) {
        apiResponse(res, 200, updated);
      } else {
        apiResponse(res, 404, { message: 'Transfer not found' });
      }
    } else if (req.method === 'DELETE') {
      const deleted = handleCrudOperation.delete('transfers.json', id);
      if (deleted) {
        res.status(204).end();
      } else {
        apiResponse(res, 404, { message: 'Transfer not found' });
      }
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Transfer API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}
