import React from 'react';
import { Routes, Route } from "react-router-dom";
import { TranslationProvider } from './Context/TranslationContext';
import Home from "./pages/LandingPage";
import RegisterForm from './pages/Register';
import Login from './pages/Login';
import OrderManagement from './pages/AddNewOrder';
import Products from './pages/Products';
import HelpCenter from './pages/Helpcenter';
import AddProductForm from './pages/AddNewProduct';
import Users from './pages/Users';
import AboutUs from './Components/Aboutus';
import Dashboard from './pages/Dashboard/OwnerDashboard';
import ShopkeeperDashboard from './pages/Dashboard/ShopkeeperDashboard';
import Sales from './pages/Sales';
import OwnerShopkeepers from './pages/OwnerShopkeeper';
import ShopkeeperProducts from './pages/ShopkeeperProducts';
import ShopkeeperSales from './pages/ShopkeeperSales';

// Import other pages as you create them
// import Inventory from "./pages/Inventory";
// import Orders from "./pages/Orders";
// import Customers from "./pages/Customers";
// import Reports from "./pages/Reports";
// import Settings from "./pages/Settings";
// import Profile from "./pages/Profile";

const App = () => {
  return (
    <TranslationProvider>
      <div className="min-h-screen bg-gray-50">
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/login" element={<Login />} />
            <Route path="/owner-dashboard" element={<Dashboard />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/add-order" element={<OrderManagement />} />
            <Route path="/products" element={<Products />} />
            <Route path="/help" element={<HelpCenter />} />
            <Route path="/products/add" element={<AddProductForm />} />
            <Route path="/users" element={<Users />} />
            <Route path="/Aboutus" element={<AboutUs />} />
            <Route path="/shopkeeper-dashboard" element={<ShopkeeperDashboard />} />
            <Route path="/owner-shopkeepers" element={<OwnerShopkeepers />} />
            <Route path="/shopkeeper-products" element={<ShopkeeperProducts />} />
            <Route path="/shopkeeper-sales" element={<ShopkeeperSales />} />




          </Routes>
        </main>
      </div>
    </TranslationProvider>
  );
};

export default App;