import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { UploadCloud, Search, Camera, ChevronRight, ChevronLeft, ShoppingBag } from 'lucide-react';
import './HomePage.css';

const CATEGORY_API = 'http://localhost:5001/api/categories';
const PRODUCT_API = 'http://localhost:5001/api/products';

const HomePage = () => {
  const [dragActive, setDragActive] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(CATEGORY_API);
        setCategories(res.data);
        if (res.data.length > 0) {
          setSelectedCategory(res.data[0].name);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh mục:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!selectedCategory) return;
      try {
        setLoading(true);
        const res = await axios.get(`${PRODUCT_API}?category=${selectedCategory}`);
        setProducts(res.data);
      } catch (err) {
        console.error('Lỗi khi tải sản phẩm:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      navigate('/search', { state: { imageFile: file, previewUrl: URL.createObjectURL(file) } });
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      navigate('/search', { state: { imageFile: file, previewUrl: URL.createObjectURL(file) } });
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-background"></div>
        <div className="container">
          <div className="hero-content">
            <h1 style={{marginTop:"20px"}} className="hero-title">TÌM KIẾM SẢN PHẨM BẰNG HÌNH ẢNH</h1>
            
            <div className="search-box glass-panel">
              <div 
                className={`upload-zone ${dragActive ? 'active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <h3>Kéo thả hình ảnh để tìm kiếm sản phẩm</h3>
                <p>hoặc</p>
                <input 
                  type="file" 
                  id="file-upload" 
                  accept="image/*" 
                  className="file-input"
                  onChange={handleChange}
                />
                <label htmlFor="file-upload" className="btn btn-primary">
                   Chọn từ máy
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="category-section container">
        <div className="section-header">
          <h2>Danh Mục</h2>
        </div>
        
        <div className="category-container">
          <div className="category-scroll-wrapper">
            {categories.map((cat) => (
              <div 
                key={cat._id} 
                className={`category-item ${selectedCategory === cat.name ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                <div className="category-icon-box">
                  <ShoppingBag size={24} />
                </div>
                <span>{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="products-section container">
        <div className="products-grid">
          {loading ? (
            <div className="loading-state">Đang tải sản phẩm...</div>
          ) : products.length > 0 ? (
            products.map((product) => (
              <div key={product._id} className="product-card" onClick={() => navigate(`/product/${product._id}`)}>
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
            <div className="empty-state">Không có sản phẩm nào trong danh mục</div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
