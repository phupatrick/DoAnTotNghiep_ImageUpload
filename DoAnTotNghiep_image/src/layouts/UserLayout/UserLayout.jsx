import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, User } from 'lucide-react';
import './UserLayout.css';

const UserLayout = () => {
  const location = useLocation();

  return (
    <div className="user-layout">
      <header className="user-header glass-panel">
        <div className="container flex-between header-inner">
          <Link to="/" className="logo">
            <h2>THP-SHOP</h2>
          </Link>
          
          <nav className="header-nav">
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Trang chủ</Link>
            <Link to="/products" className={location.pathname.startsWith('/products') ? 'active' : ''}>Sản phẩm</Link>
            <Link to="/search" className={location.pathname === '/search' ? 'active' : ''}>Tìm kiếm</Link>
          </nav>

          <div className="header-actions">
            <Link to="/cart" className="icon-btn">
              <ShoppingBag size={20} />
            </Link>
            <Link to="/login" className="icon-btn">
              <User size={20} />
            </Link>
          </div>
        </div>
      </header>

      <main className="user-main">
        <Outlet />
      </main>

      <footer className="user-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <h3>THP-SHOP</h3>
              <p>Tìm kiếm sản phẩm thời trang </p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Đồ án tốt nghiệp</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserLayout;
