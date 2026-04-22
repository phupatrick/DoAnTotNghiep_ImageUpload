import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import CategoryForm from '../../../components/Admin/CategoryForm/CategoryForm';
import '../ProductManagement/ProductManagement.css';

const API_URL = 'http://localhost:5001/api/categories';

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setCategories(res.data);
      setError(null);
    } catch (err) {
      console.error('Lỗi khi tải danh sách danh mục', err);
      setError('Chưa thể kết nối tới server. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openModal = (category = null) => {
    setCurrentCategory(category);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentCategory(null);
  };

  // Handle Form Submit
  const handleFormSubmit = async (formData) => {
    try {
      if (currentCategory && currentCategory._id) {
        // Edit Category
        await axios.put(`${API_URL}/${currentCategory._id}`, formData);
        alert('Cập nhật danh mục thành công!');
      } else {
        // Add Category
        await axios.post(API_URL, formData);
        alert('Thêm danh mục thành công!');
      }
      closeModal();
      fetchCategories(); // Refresh list
    } catch (err) {
      console.error('Lỗi khi lưu danh mục', err);
      const msg = err.response?.data?.message || 'Có lỗi xảy ra khi lưu danh mục!';
      alert(msg);
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này không?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchCategories(); // Refresh list
      } catch (err) {
        console.error('Lỗi khi xóa danh mục', err);
        alert('Có lỗi xảy ra khi xóa danh mục!');
      }
    }
  };

  // Filter Categories
  const filteredCategories = categories.filter(category => 
    category.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-page-container">
      <div className="admin-header">
        <h2>Quản lý danh mục</h2>
        
        <div className="header-actions">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Tìm kiếm danh mục..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            Thêm danh mục
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="glass-panel">
        {loading ? (
          <div className="loading-state">Đang tải dữ liệu...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="product-table">
              <thead>
                <tr>
                  <th>Tên danh mục</th>
                  <th>Mô tả</th>
                  <th>Ngày tạo</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((category) => (
                    <tr key={category._id}>
                      <td><p className="product-name">{category.name}</p></td>
                      <td>{category.description || 'Không có mô tả'}</td>
                      <td>{new Date(category.createdAt).toLocaleDateString('vi-VN')}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon btn-edit" title="Chỉnh sửa" onClick={() => openModal(category)}>
                            <Edit2 size={18} />
                          </button>
                          <button className="btn-icon btn-delete" title="Xóa" onClick={() => handleDelete(category._id)}>
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="empty-state">
                      Không tìm thấy danh mục nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <CategoryForm 
          initialData={currentCategory} 
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
        />
      )}
    </div>
  );
};

export default CategoryManagement;
