import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, Image as ImageIcon } from 'lucide-react';
import ProductForm from '../../../components/Admin/ProductForm/ProductForm';
import './ProductManagement.css';

const API_URL = 'http://localhost:5001/api/products';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null); // null means ADD, object means EDIT
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch Products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setProducts(res.data);
      setError(null);
    } catch (err) {
      console.error('Lỗi khi tải danh sách sản phẩm', err);
      setError('Chưa thể kết nối tới server. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  // Open Modal
  const openModal = (product = null) => {
    setCurrentProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentProduct(null);
  };

  // Handle Form Submit
  const handleFormSubmit = async (formData) => {
    try {
      if (currentProduct && currentProduct._id) {
        // Edit Product
        await axios.put(`${API_URL}/${currentProduct._id}`, formData);
        alert('Cập nhật sản phẩm thành công!');
      } else {
        // Add Product
        await axios.post(API_URL, formData);
        alert('Thêm sản phẩm thành công!');
      }
      closeModal();
      fetchProducts(); // Refresh list
    } catch (err) {
      console.error('Lỗi khi lưu sản phẩm', err);
      alert('Có lỗi xảy ra khi lưu sản phẩm!');
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchProducts(); // Refresh list
      } catch (err) {
        console.error('Lỗi khi xóa sản phẩm', err);
        alert('Có lỗi xảy ra khi xóa sản phẩm!');
      }
    }
  };

  // Filter Products
  const filteredProducts = products.filter(product => 
    product.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    product.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-page-container">
      <div className="admin-header">
        <h2>Quản lý sản phẩm</h2>
        
        <div className="header-actions">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Tìm kiếm sản phẩm..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            Thêm sản phẩm
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="glass-panel">
        {loading ? (
          <div className="loading-state">Đang tải biểu dữ liệu...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="product-table">
              <thead>
                <tr>
                  <th>Hình ảnh</th>
                  <th>Thông tin</th>
                  <th>Giá</th>
                  <th>Danh mục</th>
                  <th>Kho</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr key={product._id}>
                      <td>
                        {product.image ? (
                          <img src={product.image.startsWith('http') ? product.image : `http://localhost:5001${product.image}`} alt={product.name} className="product-image" />
                        ) : (
                          <div className="product-placeholder"><ImageIcon size={24} /></div>
                        )}
                      </td>
                      <td>
                        <p className="product-name">{product.name}</p>
                      </td>
                      <td className="product-price">{formatCurrency(product.price || 0)}</td>
                      <td><span className="product-category">{product.category}</span></td>
                      <td>
                        <span className={`stock-badge ${product.stock > 0 ? 'stock-in' : 'stock-out'}`}>
                          {product.stock > 0 ? `Còn (${product.stock})` : 'Hết hàng'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon btn-edit" title="Chỉnh sửa" onClick={() => openModal(product)}>
                            <Edit2 size={18} />
                          </button>
                          <button className="btn-icon btn-delete" title="Xóa" onClick={() => handleDelete(product._id)}>
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      Không tìm thấy sản phẩm nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <ProductForm 
          initialData={currentProduct} 
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
        />
      )}
    </div>
  );
};

export default ProductManagement;
