import { useState, useEffect } from 'react';

export const useFetch = (url, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('API Error');
        return res.json();
      })
      .then(data => {
        setData(data);
        setError(null);
      })
      .catch(err => {
        setError(err.message);
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [url, ...dependencies]);

  return { data, loading, error };
};

export const useInventoryData = () => {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/warehouses').then(res => res.json()),
      fetch('/api/stock').then(res => res.json()),
    ])
      .then(([productsData, warehousesData, stockData]) => {
        setProducts(productsData);
        setWarehouses(warehousesData);
        setStock(stockData);
        setError(null);
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const calculateTotalValue = () => {
    return stock.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product ? parseFloat(product.unitCost) * item.quantity : 0);
    }, 0);
  };

  const getProductTotalStock = (productId) => {
    return stock
      .filter(s => s.productId === productId)
      .reduce((sum, s) => sum + s.quantity, 0);
  };

  const refetch = async () => {
    setLoading(true);
    try {
      const [productsData, warehousesData, stockData] = await Promise.all([
        fetch('/api/products').then(res => res.json()),
        fetch('/api/warehouses').then(res => res.json()),
        fetch('/api/stock').then(res => res.json()),
      ]);
      setProducts(productsData);
      setWarehouses(warehousesData);
      setStock(stockData);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    products,
    warehouses,
    stock,
    loading,
    error,
    calculateTotalValue,
    getProductTotalStock,
    refetch,
  };
};
