import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');

const ensureDataDir = () => {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const readJsonFile = (filename) => {
  ensureDataDir();
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const jsonData = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(jsonData);
};

const writeJsonFile = (filename, data) => {
  ensureDataDir();
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};

export const getNextId = (data) => {
  if (!data || data.length === 0) return 1;
  return Math.max(...data.map(item => item.id)) + 1;
};

export const apiResponse = (res, statusCode, data) => {
  res.status(statusCode).json(data);
};

export const handleCrudOperation = {
  getAll: (filename) => readJsonFile(filename),
  
  getById: (filename, id) => {
    const data = readJsonFile(filename);
    return data.find(item => item.id === parseInt(id));
  },
  
  create: (filename, newItem) => {
    const data = readJsonFile(filename);
    newItem.id = getNextId(data);
    data.push(newItem);
    writeJsonFile(filename, data);
    return newItem;
  },
  
  update: (filename, id, updates) => {
    const data = readJsonFile(filename);
    const index = data.findIndex(item => item.id === parseInt(id));
    if (index === -1) return null;
    
    data[index] = { ...data[index], ...updates, id: parseInt(id) };
    writeJsonFile(filename, data);
    return data[index];
  },
  
  delete: (filename, id) => {
    const data = readJsonFile(filename);
    const index = data.findIndex(item => item.id === parseInt(id));
    if (index === -1) return false;
    
    data.splice(index, 1);
    writeJsonFile(filename, data);
    return true;
  },
};

export const sanitizeProductData = (product) => {
  return {
    ...product,
    unitCost: parseFloat(product.unitCost),
    reorderPoint: parseInt(product.reorderPoint),
    sku: String(product.sku).trim(),
    name: String(product.name).trim(),
    category: String(product.category).trim(),
  };
};

export const sanitizeStockData = (stock) => {
  return {
    ...stock,
    productId: parseInt(stock.productId),
    warehouseId: parseInt(stock.warehouseId),
    quantity: parseInt(stock.quantity),
  };
};

export const sanitizeWarehouseData = (warehouse) => {
  return {
    ...warehouse,
    name: String(warehouse.name).trim(),
    location: String(warehouse.location).trim(),
    code: String(warehouse.code).trim(),
  };
};

export const sanitizeTransferData = (transfer) => {
  return {
    ...transfer,
    sourceWarehouseId: parseInt(transfer.sourceWarehouseId),
    destinationWarehouseId: parseInt(transfer.destinationWarehouseId),
    productId: parseInt(transfer.productId),
    quantity: parseInt(transfer.quantity),
    status: String(transfer.status).trim(),
    timestamp: transfer.timestamp || new Date().toISOString(),
  };
};
