import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CartPage from './pages/CartPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CategoryPage from './pages/CategoryPage';
import ShopByTeamPage from './pages/ShopByTeamPage';
import TeamGearPage from './pages/TeamGearPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import VerifyOtpPage from './pages/VerifyOtpPage';
import OrderStatusPage from './pages/OrderStatusPage';
import OrdersPage from './pages/OrdersPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import './styles/tailwind.css';


const App: React.FC = () => (
  <AuthProvider>
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"             element={<HomePage />} />
          <Route path="/cart"         element={<CartPage />} />
          <Route path="/product/:id"   element={<ProductDetailPage />} />
          <Route path="/men"          element={<CategoryPage />} />
          <Route path="/shop-by-team" element={<ShopByTeamPage />} />
          <Route path="/team/:teamId"  element={<TeamGearPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/signup"       element={<SignupPage />} />
          <Route path="/verify-otp"   element={<VerifyOtpPage />} />
          <Route path="/order/:orderId" element={<OrderStatusPage />} />
          <Route path="/order/:orderId/instapay-instructions" element={<OrderConfirmationPage mode="instapay" />} />
          <Route path="/order/:orderId/success" element={<OrderConfirmationPage mode="cod" />} />
          <Route path="/orders"       element={<OrdersPage />} />
          <Route path="*"             element={<HomePage />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  </AuthProvider>
);

export default App;
