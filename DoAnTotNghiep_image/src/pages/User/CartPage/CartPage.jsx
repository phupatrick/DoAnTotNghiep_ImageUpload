import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import './CartPage.css';

const CartPage = () => {
  const mockCartItems = [
    { id: 1, name: "Áo sơ mi lụa tơ tằm", price: 550000, quantity: 1, store: "Zara" },
    { id: 2, name: "Chân váy chữ A", price: 350000, quantity: 2, store: "Mango" }
  ];

  const total = mockCartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <div className="cart-page container">
      <h2 className="page-title"><ShoppingBag size={24}/> Giỏ hàng của bạn</h2>
      
      <div className="cart-layout">
        <div className="cart-items-section">
          {mockCartItems.map(item => (
            <div key={item.id} className="cart-item glass-panel">
              <div className="item-image">
                <div className="placeholder">IMG</div>
              </div>
              <div className="item-info">
                <h3>{item.name}</h3>
                <p className="item-store">Cửa hàng: {item.store}</p>
                <div className="item-actions">
                  <div className="quantity-control">
                    <button className="qty-btn">-</button>
                    <span>{item.quantity}</span>
                    <button className="qty-btn">+</button>
                  </div>
                  <button className="btn text-danger remove-btn"><Trash2 size={18}/></button>
                </div>
              </div>
              <div className="item-price">
                {formatPrice(item.price * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary-section">
          <div className="summary-card glass-panel">
            <h3>Tổng đơn hàng</h3>
            <div className="summary-row">
              <span>Tạm tính</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="summary-row">
              <span>Phí giao hàng</span>
              <span>Miễn phí</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row total">
              <span>Tổng cộng</span>
              <span>{formatPrice(total)}</span>
            </div>
            <button className="btn btn-primary checkout-btn">
              Tiến hành thanh toán <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
