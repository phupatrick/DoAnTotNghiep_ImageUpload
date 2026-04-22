import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, Users, LogOut } from 'lucide-react';
import './AdminLayout.css';

const AdminLayout = () => {
  const location = useLocation();

  const navItems = [
    { path: '/admin', label: 'Tổng quan' },
    { path: '/admin/products', label: 'Sản phẩm' },
    { path: '/admin/categories', label: 'Danh mục' },
    { path: '/admin/accounts', label: 'Tài khoản' },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2>Admin</h2>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="nav-item text-danger">
            <LogOut size={20} />
            <span>Đăng xuất</span>
          </Link>
        </div>
      </aside>

      <div className="admin-content-wrapper">
        <header className="admin-topbar glass-panel">
          <div className="topbar-left">
            <h3 className="page-title">Quản trị hệ thống</h3>
          </div>
          <div className="topbar-right">
            <div className="admin-profile">
              <span>Admin</span>
            </div>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
