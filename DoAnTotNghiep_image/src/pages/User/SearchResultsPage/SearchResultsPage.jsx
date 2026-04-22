import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ShoppingCart, Loader2 } from 'lucide-react';
import './SearchResultsPage.css';

const AI_API = 'http://localhost:5000/api/search';
const PRODUCT_API = 'http://localhost:5001/api/products';

const SearchResultsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { imageFile, previewUrl } = location.state || {};

  const [aiResult, setAiResult] = useState(null);
  const [matchedProducts, setMatchedProducts] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Nếu không có ảnh thì quay về trang chủ
    if (!imageFile) {
      navigate('/');
      return;
    }

    const analyzeImage = async () => {
      try {
        setAnalyzing(true);
        setError(null);

        // Gửi ảnh sang AI Backend (Python - Port 5000)
        const formData = new FormData();
        formData.append('image', imageFile);
        
        const aiRes = await axios.post(AI_API, formData);
        setAiResult(aiRes.data);

        // API mới trả về results array trực tiếp (feature vector similarity)
        if (aiRes.data.results && aiRes.data.results.length > 0) {
          setMatchedProducts(aiRes.data.results);
        } else {
          setMatchedProducts([]);
        }

      } catch (err) {
        console.error('Lỗi phân tích:', err);
        setError(' Vui lòng kiểm tra Server AI đã chạy chưa');
      } finally {
        setAnalyzing(false);
      }
    };

    analyzeImage();
  }, [imageFile, navigate]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="search-results-page container" style={{padding: '2rem 1rem'}}>
      <div className="search-header" style={{marginBottom: '2rem'}}>
        <Link to="/" className="btn btn-outline btn-back">
          <ArrowLeft size={18} /> Quay lại tìm kiếm
        </Link>
        <h2 className="title" style={{marginTop: '1.5rem', fontSize: '2rem'}}>Kết quả phân tích AI</h2>
      </div>

      <div className="results-container" style={{display: 'grid', gridTemplateColumns: 'minmax(300px, 350px) 1fr', gap: '2rem'}}>
        <div className="original-image-section">
          <div className="uploaded-image-preview glass-panel" style={{padding: '1.5rem', borderRadius: '24px', position: 'sticky', top: '2rem'}}>
             <div className="image-wrapper" style={{width: '100%', borderRadius: '16px', overflow: 'hidden', marginBottom: '1.5rem', background: '#f0f0f0'}}>
                {previewUrl ? (
                  <img src={previewUrl} alt="Original" style={{width: '100%', height: 'auto', display: 'block'}} />
                ) : (
                  <div style={{padding: '4rem', textAlign: 'center'}}>Đang tải ảnh...</div>
                )}
             </div>
             
             <div className="ai-info-box">
                <h3 style={{fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)'}}>Kết quả tìm kiếm AI</h3>
                {analyzing ? (
                  <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-color)'}}>
                    <Loader2 className="animate-spin" size={24} />
                    <p>AI đang phân tích ảnh...</p>
                  </div>
                ) : aiResult && aiResult.results && aiResult.results.length > 0 ? (
                  <div>
                    <div style={{marginBottom: '0.5rem'}}>
                      <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>Sản phẩm khớp nhất:</span>
                      <p style={{fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-primary)'}}>{aiResult.results[0].name}</p>
                    </div>
                    <div>
                      <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>Độ tương đồng:</span>
                      <p style={{fontSize: '1.2rem', fontWeight: '600', color: 'var(--accent-color)'}}>{aiResult.results[0].similarity}%</p>
                    </div>
                    <div style={{height: '6px', background: '#e0e0e0', borderRadius: '3px', marginTop: '1rem', overflow: 'hidden'}}>
                       <div style={{height: '100%', background: 'var(--accent-color)', width: `${aiResult.results[0].similarity}%`}}></div>
                    </div>
                    {aiResult.evaluation && (
                      <div style={{marginTop: '1.5rem', padding: '1rem', background: '#f5fbf7', borderRadius: '12px', borderLeft: '4px solid #4a9'}}>
                        <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>Độ phủ (Recall):</span>
                        <p style={{fontSize: '1.2rem', fontWeight: 'bold', color: '#2a6b4a'}}>
                          {Math.round(aiResult.evaluation.recall * 100)}%
                        </p>
                        <span style={{fontSize: '0.75rem', color: '#666'}}>Tìm thấy {aiResult.evaluation.true_positive} / {aiResult.evaluation.total_relevant} sản phẩm cùng loại</span>
                      </div>
                    )}
                  </div>
                ) : error ? (
                  <p style={{color: '#ef4444', fontSize: '0.9rem'}}>{error}</p>
                ) : null}
             </div>
          </div>
        </div>

        {/* Cột phải: Danh sách sản phẩm phù hợp */}
        <div className="matched-products-section">
          <div className="section-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
            <h3 style={{fontSize: '1.5rem'}}>Sản phẩm tương tự</h3>
            <span style={{color: 'var(--text-secondary)'}}>{matchedProducts.length} kết quả</span>
          </div>

          {!analyzing && matchedProducts.length === 0 && !error && (
            <div style={{padding: '5rem', textAlign: 'center', background: 'white', borderRadius: '24px'}}>
               <p style={{fontSize: '1.2rem', color: 'var(--text-secondary)'}}>Không tìm thấy sản phẩm nào trong kho khớp với danh mục này.</p>
            </div>
          )}

          <div className="results-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '2rem'}}>
            {matchedProducts.map(product => (
              <div 
                key={product._id} 
                className="product-card"
                onClick={() => navigate(`/product/${product._id}`)}
                style={{background: 'white', borderRadius: '20px', overflow: 'hidden', cursor: 'pointer', border: '1px solid #eee', transition: 'transform 0.3s ease'}}
              >
                <div style={{height: '280px', overflow: 'hidden'}}>
                  <img 
                    src={product.image.startsWith('http') ? product.image : `http://localhost:5001${product.image}`} 
                    alt={product.name} 
                    style={{width: '100%', height: '100%', objectFit: 'cover'}}
                  />
                </div>
                <div style={{padding: '1.25rem'}}>
                   <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase'}}>{product.category}</span>
                   <h4 style={{fontSize: '1.1rem', margin: '0.5rem 0', fontWeight: '600'}}>{product.name}</h4>
                   <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem'}}>
                     <span style={{fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent-color)'}}>{formatCurrency(product.price)}</span>
                     <button className="btn btn-primary" style={{padding: '0.5rem', borderRadius: '12px'}}>
                        <ShoppingCart size={18} />
                     </button>
                   </div>
                   {product.similarity !== undefined && (
                     <div style={{marginTop: '0.5rem', fontSize: '0.8rem', color: '#4a9', fontWeight: '500'}}>Tương đồng: {product.similarity}%</div>
                   )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;
