import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, ShoppingBag } from 'lucide-react';
import './ProductsPage.css';

const PRODUCT_API = 'http://localhost:5001/api/products';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await axios.get(PRODUCT_API);
        setProducts(res.data);
      } catch (err) {
        console.error('Lỗi khi tải sản phẩm:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="products-page">
      <div className="container">
        <header className="page-header">
          <h1>Tất cả sản phẩm</h1>
          <div className="search-bar glass-panel">
            <Search size={20} className="search-icon" />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo tên hoặc danh mục..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        {loading ? (
          <div className="loading-state">Đang tải sản phẩm...</div>
        ) : (
          <div className="products-grid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div 
                  key={product._id} 
                  className="product-card" 
                  onClick={() => navigate(`/product/${product._id}`)}
                >
                  <div className="product-image-box">
                    <img 
                      src={product.image.startsWith('http') ? product.image : `http://localhost:5001${product.image}`} 
                      alt={product.name} 
                    />
                  </div>
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="product-category">{product.category}</p>
                    <div className="product-bottom">
                      <span className="price">{formatCurrency(product.price)}</span>
                      <button 
                        className="btn btn-sm btn-outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/product/${product._id}`);
                        }}
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">Không tìm thấy sản phẩm nào phù hợp với tìm kiếm của bạn.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
