import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import UserLayout from './layouts/UserLayout/UserLayout';
import AdminLayout from './layouts/AdminLayout/AdminLayout';

import HomePage from './pages/User/HomePage/HomePage';
import SearchResultsPage from './pages/User/SearchResultsPage/SearchResultsPage';
import CartPage from './pages/User/CartPage/CartPage';
import LoginPage from './pages/Login/LoginPage';
import ProductDetailsPage from './pages/User/ProductDetailsPage/ProductDetailsPage';
import ProductsPage from './pages/User/ProductsPage/ProductsPage';

import AdminDashboard from './pages/Admin/Dashboard/AdminDashboard';
import ProductManagement from './pages/Admin/ProductManagement/ProductManagement';
import CategoryManagement from './pages/Admin/CategoryManagement/CategoryManagement';
import AccountManagement from './pages/Admin/AccountManagement/AccountManagement';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* User Routes */}
        <Route path="/" element={<UserLayout />}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="search" element={<SearchResultsPage />} />
          <Route element={<ProtectedRoute isAdmin={false} />}>
            <Route path="cart" element={<CartPage />} />
          </Route>
          <Route path="product/:id" element={<ProductDetailsPage />} />
        </Route>

        {/* Global Routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Admin Routes */}
        <Route element={<ProtectedRoute isAdmin={true} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="accounts" element={<AccountManagement />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;