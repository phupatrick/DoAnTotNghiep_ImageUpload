import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Get redirect path from query string
  const queryParams = new URLSearchParams(location.search);
  const redirectPath = queryParams.get('redirect') || '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const res = await axios.post('http://localhost:5001/api/users/login', {
        email,
        password
      });
      
      const userData = res.data;
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('isLoggedIn', 'true');
      
      if (userData.isAdmin) {
        navigate('/admin');
      } else {
        navigate(redirectPath);
      }
    } catch (err) {
      console.error('Lỗi đăng nhập:', err);
      setError(err.response?.data?.message || 'Email hoặc mật khẩu không chính xác');
    }
  };

  const goToAdmin = () => {
    navigate('/login');
  };

  return (
    <div className="login-page">
      <div className="login-background"></div>
      
      <div className="login-container">
        <div className="login-card glass-panel">
          <div className="login-header">
            <h2>THP-SHOP</h2>
          </div>
          
          {error && <div className="error-message" style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

          <form className="login-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                placeholder="Nhập email..." 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            
            <div className="form-group">
              <label>Mật khẩu</label>
              <input 
                type="password" 
                placeholder="Nhập mật khẩu..." 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            
           
            
            <button type="submit" className="btn btn-primary login-btn">
              Đăng nhập
            </button>
          </form>

          <div className="login-footer">
            <p>Chưa có tài khoản? <a href="#">Đăng ký ngay</a></p>
            <p style={{ marginTop: '1rem', fontSize: '0.8rem' }}>
              <button 
                type="button" 
                onClick={goToAdmin} 
                style={{textDecoration: 'underline', color: 'var(--text-secondary)'}}
              >
                Đăng nhập với quyền Admin (Demo)
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
