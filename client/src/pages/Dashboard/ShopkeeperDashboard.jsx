import React, { useState, useEffect } from "react";
import {
  FiHome,
  FiShoppingCart,
  FiBox,
  FiUsers,
  FiHelpCircle,
  FiLogOut,
  FiMenu,
  FiX,
  FiDollarSign,
  FiPackage,
  FiBarChart2,
  FiRefreshCw,
  FiCalendar,
  FiShoppingBag,
  FiTrendingUp,
  FiBell,
  FiSettings
} from "react-icons/fi";
import { useTranslation } from "../../Context/TranslationContext";
import { useLocation, useNavigate } from "react-router-dom";

const ShopkeeperDashboard = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [storeData, setStoreData] = useState(null);

  useEffect(() => {
    // Set current date
    const date = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    setCurrentDate(date.toLocaleDateString('en-US', options));

    // Get user data from localStorage
    const firstName = localStorage.getItem("firstName");
    const lastName = localStorage.getItem("lastName");
    const email = localStorage.getItem("email");
    const role = localStorage.getItem("role");
    const userId = localStorage.getItem("userId");

    const userObj = {
      firstName: firstName,
      lastName: lastName,
      email: email,
      role: role,
      id: userId
    };

    console.log("Shopkeeper data from localStorage:", userObj);
    
    if (firstName || lastName || email) {
      setUserData(userObj);
    }

    // Load store data (mock - replace with API call)
    loadStoreData();
  }, []);

  const loadStoreData = () => {
    // Mock store data - replace with API
    const store = {
      name: "John's Electronics",
      owner: "John Doe",
      contact: "+255 123 456 789",
      address: "123 Main Street, Dar es Salaam",
      totalProducts: 45,
      lowStockProducts: 3,
      monthlySales: 1250000,
      performance: "+15%"
    };
    setStoreData(store);
  };

  const menuItems = [
    {
      icon: <FiHome />,
      text: t('dashboard') || 'Dashboard',
      path: '/shopkeeper-dashboard',
      active: location.pathname === '/shopkeeper-dashboard'
    },
    {
      icon: <FiShoppingCart />,
      text: t('sales') || 'Sales',
      path: '/shopkeeper-sales',
      active: location.pathname === '/shopkeeper-sales'
    },
    {
      icon: <FiBox />,
      text: t('products') || 'Products',
      path: '/shopkeeper-products',
      active: location.pathname === '/shopkeeper-products'
    },
    {
      icon: <FiShoppingBag />,
      text: t('orders') || 'Orders',
      path: '/shopkeeper-orders',
      active: location.pathname === '/shopkeeper-orders'
    },
    {
      icon: <FiUsers />,
      text: t('customers') || 'Customers',
      path: '/shopkeeper-customers',
      active: location.pathname === '/shopkeeper-customers'
    },
    {
      icon: <FiBell />,
      text: t('notifications') || 'Notifications',
      path: '/shopkeeper-notifications',
      active: location.pathname === '/shopkeeper-notifications',
      badge: 3
    },
    {
      icon: <FiSettings />,
      text: t('settings') || 'Settings',
      path: '/shopkeeper-settings',
      active: location.pathname === '/shopkeeper-settings'
    },
    {
      icon: <FiHelpCircle />,
      text: t('help') || 'Help & Support',
      path: '/shopkeeper-help',
      active: location.pathname === '/shopkeeper-help'
    },
    {
      icon: <FiLogOut />,
      text: t('logout') || 'Logout',
      path: '/login',
      active: false
    },
  ];

  const statsData = [
    {
      title: t('todaySales') || 'Today\'s Sales',
      value: "125,000 Tsh",
      change: "+8.2%",
      icon: <FiDollarSign />,
      color: "blue",
      trend: "up"
    },
    {
      title: t('totalProducts') || 'Total Products',
      value: "45",
      change: "+3",
      icon: <FiPackage />,
      color: "green",
      trend: "up"
    },
    {
      title: t('lowStock') || 'Low Stock',
      value: "3",
      change: "-1",
      icon: <FiTrendingUp />,
      color: "orange",
      trend: "down"
    },
    {
      title: t('pendingOrders') || 'Pending Orders',
      value: "5",
      change: "+2",
      icon: <FiShoppingBag />,
      color: "purple",
      trend: "up"
    },
  ];

  const recentSales = [
    {
      id: 1,
      customer: "Alice Johnson",
      product: "JBL Headset",
      amount: 300000,
      date: "Today, 10:30 AM",
      status: "completed"
    },
    {
      id: 2,
      customer: "Bob Williams",
      product: "Samsung Speaker",
      amount: 120000,
      date: "Today, 09:15 AM",
      status: "completed"
    },
    {
      id: 3,
      customer: "Charlie Brown",
      product: "USB Cable",
      amount: 15000,
      date: "Yesterday, 4:45 PM",
      status: "completed"
    },
    {
      id: 4,
      customer: "Diana Miller",
      product: "Power Bank",
      amount: 85000,
      date: "Yesterday, 2:30 PM",
      status: "pending"
    },
  ];

  const money = (value) =>
    new Intl.NumberFormat("en-US").format(value) + " Tsh";

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const handleNavigation = (path) => {
    if (path === '/login') {
      localStorage.clear();
      navigate('/login');
    } else {
      navigate(path);
    }
    setSidebarOpen(false);
  };

  const getUserFullName = () => {
    if (!userData) return "";
    const firstName = userData.firstName || '';
    const lastName = userData.lastName || '';
    if (firstName && lastName) {
      return `${firstName} ${lastName}`.trim();
    }
    return firstName || lastName || "";
  };

  const getUserDisplayName = () => {
    const fullName = getUserFullName();
    if (fullName) {
      return fullName;
    }
    if (userData?.email) {
      return userData.email.split('@')[0];
    }
    return "Shopkeeper";
  };

  const getUserInitials = () => {
    if (!userData) return "S";
    const firstName = userData.firstName || '';
    const lastName = userData.lastName || '';
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    } else if (firstName) {
      return firstName.charAt(0).toUpperCase();
    } else if (lastName) {
      return lastName.charAt(0).toUpperCase();
    } else if (userData.email) {
      return userData.email.charAt(0).toUpperCase();
    }
    return "S";
  };

  const getStoreName = () => {
    return storeData?.name || "My Store";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-green-700 text-white rounded-lg shadow-lg"
      >
        {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex">
        {/* SIDEBAR - Green theme for shopkeeper */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-green-900 to-green-800 text-white p-6
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:translate-x-0
        `}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Shopkeeper</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 hover:bg-green-700 rounded-lg"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* User Profile in Sidebar */}
          <div className="flex items-center gap-3 mb-6 p-3 bg-green-800 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center font-semibold text-lg">
              {getUserInitials()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate text-lg">{getUserDisplayName()}</p>
              <p className="text-xs text-green-300 mt-1">Shopkeeper</p>
              <p className="text-xs text-green-200 truncate">{getStoreName()}</p>
            </div>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item, index) => (
              <MenuItem
                key={index}
                icon={item.icon}
                text={item.text}
                active={item.active}
                badge={item.badge}
                onClick={() => handleNavigation(item.path)}
              />
            ))}
          </nav>

          {/* Store Info */}
          {storeData && (
            <div className="mt-6 pt-6 border-t border-green-700">
              <div className="text-sm">
                <p className="font-semibold mb-1">Store Info</p>
                <p className="text-green-200 truncate">{storeData.name}</p>
                <p className="text-green-300 text-xs mt-1">{storeData.address}</p>
              </div>
            </div>
          )}

          {/* Sidebar Footer */}
          <div className="absolute bottom-6 left-6 right-6">
            <div className="text-center text-green-200 text-sm">
              <p>Shopkeeper Dashboard v1.0</p>
              <p className="text-xs mt-1">Managed by Store Owner</p>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="flex-1 min-h-screen overflow-x-hidden">
          {/* TOP BAR - Green theme */}
          <header className="bg-white shadow px-4 sm:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-gray-800">Shopkeeper Dashboard</h1>
                <div className="flex items-center mt-1">
                  <FiCalendar className="h-4 w-4 text-gray-500 mr-2" />
                  <span className="text-sm text-gray-600">{currentDate}</span>
                  <span className="mx-2">•</span>
                  <span className="text-sm text-green-600 font-medium">{getStoreName()}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleRefresh}
                  className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors duration-200"
                >
                  <FiRefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium">{t('refresh') || 'Refresh'}</span>
                </button>
                
                {/* User Info Display */}
                <div className="flex items-center space-x-3">
                  <div className="hidden sm:block text-right">
                    <p className="font-semibold text-gray-800">{getUserDisplayName()}</p>
                    <p className="text-xs text-gray-500">Shopkeeper • {getStoreName()}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-semibold">
                    {getUserInitials()}
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* MAIN CONTENT */}
          <main className="p-4 sm:p-6">
            {/* Welcome Banner - Green theme */}
            <div className="mb-6">
              <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-xl p-4 sm:p-6 text-white">
                <h2 className="text-xl sm:text-2xl font-bold mb-2">
                  Welcome, {getUserDisplayName()}!
                </h2>
                <p className="text-green-100 mb-1">
                  Managing: {getStoreName()}
                </p>
                <p className="text-green-100">
                  Track your store's performance and manage inventory efficiently.
                </p>
              </div>
            </div>

            {/* Stats Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {statsData.map((stat, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2 rounded-lg ${getColorClass(stat.color)}`}>
                      <span className={`text-${stat.color}-600`}>{stat.icon}</span>
                    </div>
                    <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.change}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{stat.value}</h3>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                </div>
              ))}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Sales */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-900">Recent Sales</h3>
                  <button className="text-sm text-green-600 hover:text-green-700 font-medium">
                    View All
                  </button>
                </div>

                <div className="space-y-4">
                  {recentSales.map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{sale.customer}</p>
                        <p className="text-sm text-gray-500">{sale.product}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">{money(sale.amount)}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${sale.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {sale.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Today</span>
                    <span className="font-bold text-green-600">{money(435000)}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => navigate('/shopkeeper-sales')}
                    className="flex flex-col items-center justify-center p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"
                  >
                    <FiShoppingCart className="h-8 w-8 text-blue-600 mb-2" />
                    <span className="font-medium text-blue-700">New Sale</span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/shopkeeper-inventory')}
                    className="flex flex-col items-center justify-center p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors"
                  >
                    <FiBox className="h-8 w-8 text-green-600 mb-2" />
                    <span className="font-medium text-green-700">Add Product</span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/shopkeeper-orders')}
                    className="flex flex-col items-center justify-center p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors"
                  >
                    <FiShoppingBag className="h-8 w-8 text-purple-600 mb-2" />
                    <span className="font-medium text-purple-700">View Orders</span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/shopkeeper-customers')}
                    className="flex flex-col items-center justify-center p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors"
                  >
                    <FiUsers className="h-8 w-8 text-orange-600 mb-2" />
                    <span className="font-medium text-orange-700">Customers</span>
                  </button>
                </div>

                {/* Store Summary */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-700 mb-3">Store Summary</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Monthly Target</span>
                      <span className="font-medium">1,500,000 Tsh</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Achieved</span>
                      <span className="font-medium text-green-600">1,250,000 Tsh</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Performance</span>
                      <span className="font-medium text-green-600">+15%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Store Information */}
            <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Store Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Store Name</p>
                  <p className="font-medium">{getStoreName()}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Shopkeeper</p>
                  <p className="font-medium">{getUserFullName()}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Contact Email</p>
                  <p className="font-medium">{userData?.email || "N/A"}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Products</p>
                  <p className="font-medium">{storeData?.totalProducts || "0"}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Low Stock Alert</p>
                  <p className={`font-medium ${(storeData?.lowStockProducts || 0) > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                    {storeData?.lowStockProducts || "0"} products
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Monthly Sales</p>
                  <p className="font-medium text-green-600">{money(storeData?.monthlySales || 0)}</p>
                </div>
              </div>
            </div>
          </main>

          {/* FOOTER */}
          <footer className="bg-white border-t border-gray-200 px-4 sm:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-center sm:text-left">
              <div className="text-gray-600 text-sm mb-2 sm:mb-0">
                © 2024 Shopkeeper Dashboard. All rights reserved.
              </div>
              <div className="text-xs text-gray-500">
                <span className="mx-2">Store: {getStoreName()}</span>
                <span className="mx-2">•</span>
                <span className="mx-2">User: {getUserDisplayName()}</span>
                <span className="mx-2">•</span>
                <span className="mx-2">Role: Shopkeeper</span>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              <div className="text-gray-700 font-medium">Refreshing data...</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function for color classes
const getColorClass = (color) => {
  switch(color) {
    case 'blue': return 'bg-blue-50';
    case 'green': return 'bg-green-50';
    case 'purple': return 'bg-purple-50';
    case 'orange': return 'bg-orange-50';
    default: return 'bg-gray-50';
  }
};

const MenuItem = ({ icon, text, active, badge, onClick }) => (
  <div
    onClick={onClick}
    className={`
      flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors duration-200 relative
      ${active 
        ? 'bg-green-700 text-white' 
        : 'hover:bg-green-700 hover:bg-opacity-50 text-green-100'
      }
    `}
  >
    <span className="text-lg">{icon}</span>
    <span className="font-medium flex-1">{text}</span>
    {badge !== undefined && (
      <span className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
        {badge}
      </span>
    )}
    {active && !badge && (
      <div className="ml-2 w-2 h-2 bg-white rounded-full"></div>
    )}
  </div>
);

export default ShopkeeperDashboard;