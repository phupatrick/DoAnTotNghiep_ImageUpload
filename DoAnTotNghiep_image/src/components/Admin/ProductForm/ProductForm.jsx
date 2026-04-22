import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ProductForm.css';

const ProductForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    stock: '',
    description: ''
  });
  
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Fetch categories when component mounts
    const fetchCategories = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/categories');
        setCategories(res.data);
      } catch (err) {
        console.error("Lỗi lấy danh mục", err);
      }
    };
    fetchCategories();

    if (initialData) {
      setFormData({
        name: initialData.name || '',
        price: initialData.price || '',
        category: initialData.category || '',
        stock: initialData.stock || '',
        description: initialData.description || ''
      });
      if (initialData.image) {
        setPreviewUrl(initialData.image.startsWith('http') ? initialData.image : `http://localhost:5001${initialData.image}`);
      }
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category) {
      alert("Vui lòng điền các trường bắt buộc (Tên, Giá, Danh mục)");
      return;
    }
    
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('price', formData.price);
    submitData.append('category', formData.category);
    submitData.append('stock', formData.stock || 0);
    submitData.append('description', formData.description || '');
    
    if (imageFile) {
      submitData.append('image', imageFile);
    }
    
    onSubmit(submitData);
  };

  return (
    <div className="product-form-overlay">
      <div className="product-form-container">
        <div className="product-form-header">
          <h2>{initialData ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h2>
          <button className="close-btn" onClick={onCancel}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="product-form" encType="multipart/form-data">
          <div className="form-group">
            <label>Tên sản phẩm *</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              placeholder="Nhập tên sản phẩm"
              required 
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Giá (VNĐ) *</label>
              <input 
                type="number" 
                name="price" 
                value={formData.price} 
                onChange={handleChange} 
                placeholder="Ví dụ: 150000"
                required 
              />
            </div>
            <div className="form-group">
              <label>Tồn kho</label>
              <input 
                type="number" 
                name="stock" 
                value={formData.stock} 
                onChange={handleChange} 
                placeholder="Số lượng"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Danh mục *</label>
            <select 
              name="category" 
              value={formData.category} 
              onChange={handleChange} 
              required
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label>Hình ảnh sản phẩm</label>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <input 
                  type="file" 
                  name="image" 
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ width: '100%', padding: '0.5rem', border: '1px dashed #ccc', borderRadius: '4px', cursor: 'pointer' }}
                />
                <p style={{ fontSize: '0.8rem', color: '#888', marginTop: '5px' }}>Chấp nhận các định dạng ảnh phổ biến (JPG, PNG...)</p>
              </div>
              {previewUrl ? (
                <div style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #eee' }}>
                  <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ) : (
                <div style={{ width: '80px', height: '80px', borderRadius: '8px', backgroundColor: '#f5f5f5', border: '1px dashed #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '0.8rem', textAlign: 'center' }}>
                  Chưa có ảnh
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Mô tả sản phẩm</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              placeholder="Nhập mô tả sản phẩm..."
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

export default ProductForm;
