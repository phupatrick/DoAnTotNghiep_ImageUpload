import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag, ArrowLeft, Star, ShieldCheck, Truck } from 'lucide-react';
import './ProductDetailsPage.css';

const PRODUCT_API = 'http://localhost:5001/api/products';

const ProductDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await axios.get(`${PRODUCT_API}`);
                const foundProduct = res.data.find(p => p._id === id);
                setProduct(foundProduct);
            } catch (err) {
                console.error('Lỗi khi tải chi tiết sản phẩm:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAddToCart = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            navigate(`/login?redirect=/product/${id}`);
            return;
        }
        alert('Đã thêm sản phẩm vào giỏ hàng!');
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    if (loading) return <div className="loading-state container">Đang tải chi tiết sản phẩm...</div>;
    if (!product) return <div className="empty-state container">Không tìm thấy sản phẩm.</div>;

    return (
        <div className="product-details-page container">
            <button className="btn-back" onClick={() => navigate(-1)}>
                <ArrowLeft size={20} /> Quay lại
            </button>

            <div className="details-grid">
                <div className="product-gallery">
                    <div className="main-image glass-panel">
                        <img 
                            src={product.image.startsWith('http') ? product.image : `http://localhost:5001${product.image}`} 
                            alt={product.name} 
                        />
                    </div>
                </div>

                <div className="product-info-section">
                    <div className="info-header">
                        <span className="category-tag">{product.category}</span>
                        
                        <h1>{product.name}</h1>
                        <p className="price">{formatCurrency(product.price)}</p>
                    </div>

                    <div className="info-body">
                        <h3>Mô tả sản phẩm</h3>
                        <p>{product.description || "Sản phẩm chất lượng cao với thiết kế hiện đại, phù hợp cho nhiều dịp khác nhau. Chất liệu bền bỉ và thoải mái khi sử dụng."}</p>
                        
                        <div className="stock-info">
                            <span className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                                {product.stock > 0 ? `Còn hàng (${product.stock})` : 'Hết hàng'}
                            </span>
                        </div>

                        <div className="purchase-controls">
                            <div className="quantity-selector">
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                                <span>{quantity}</span>
                                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
                            </div>
                            <button 
                                className="btn btn-primary add-to-cart-btn" 
                                onClick={handleAddToCart}
                                disabled={product.stock === 0}
                            >
                                <ShoppingBag size={20} /> Thêm vào giỏ hàng
                            </button>
                        </div>
                    </div>

                   
                </div>
            </div>
        </div>
    );
};

export default ProductDetailsPage;
