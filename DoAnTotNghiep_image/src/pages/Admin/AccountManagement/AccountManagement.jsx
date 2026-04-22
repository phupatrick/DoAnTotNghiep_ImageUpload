import React from 'react';

const AccountManagement = () => {
  return (
    <div className="admin-page">
      <div className="flex-between" style={{marginBottom: '2rem'}}>
        <h2>Quản lý tài khoản</h2>
        <button className="btn btn-primary">+ Tạo tài khoản Admin</button>
      </div>
      <div className="glass-panel" style={{padding: '2rem'}}>
         <p style={{color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem'}}>
          [Danh sách tài khoản Users / Admins hiện có trong hệ thống]
        </p>
      </div>
    </div>
  );
};

export default AccountManagement;
