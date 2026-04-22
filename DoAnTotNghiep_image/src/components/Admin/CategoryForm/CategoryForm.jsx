import React, { useState, useEffect } from 'react';
import './CategoryForm.css';

const CategoryForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        description: initialData.description || ''
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) {
      alert("Vui lòng điền tên danh mục");
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="product-form-overlay">
      <div className="product-form-container" style={{maxWidth: '500px'}}>
        <div className="product-form-header">
          <h2>{initialData ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</h2>
          <button className="close-btn" onClick={onCancel}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-group">
            <label>Tên danh mục *</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              placeholder="Nhập tên danh mục"
              required 
            />
          </div>

          <div className="form-group">
            <label>Mô tả</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              placeholder="Nhập mô tả danh mục..."
              rows="4"
            ></textarea>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onCancel}>Hủy</button>
            <button type="submit" className="btn-submit">
              {initialData ? 'Cập nhật' : 'Thêm mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryForm;
