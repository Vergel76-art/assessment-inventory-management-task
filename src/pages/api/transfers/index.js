import { handleCrudOperation, sanitizeTransferData, apiResponse } from '@/utils/api';

export default function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const transfers = handleCrudOperation.getAll('transfers.json');
      apiResponse(res, 200, transfers);
    } else if (req.method === 'POST') {
      const sanitized = sanitizeTransferData(req.body);
      const newTransfer = handleCrudOperation.create('transfers.json', sanitized);
      apiResponse(res, 201, newTransfer);
    } else {
      apiResponse(res, 405, { message: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Transfers API error:', error);
    apiResponse(res, 500, { message: 'Internal server error' });
  }
}
