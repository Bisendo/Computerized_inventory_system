import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FiHome,
  FiShoppingCart,
  FiBox,
  FiAlertCircle,
  FiKey,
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
  FiUserPlus,
  FiMail,
  FiPhone,
  FiCheckCircle,
  FiClock,
  FiEdit,
  FiTrash2,
  FiSearch,
  FiEye,
  FiEyeOff
} from "react-icons/fi";
import { useTranslation } from "../../Context/TranslationContext";
import { useLocation, useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:4001";

const OwnerDashboard = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showCreateShopkeeper, setShowCreateShopkeeper] = useState(false);
  const [shopkeepers, setShopkeepers] = useState([]);
  const [newShopkeeper, setNewShopkeeper] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    sendEmail: true
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [creatingShopkeeper, setCreatingShopkeeper] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loadingShopkeepers, setLoadingShopkeepers] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [generatedPassword, setGeneratedPassword] = useState("");

  // Get user data from localStorage on component mount
  useEffect(() => {
    initializeDashboard();
  }, []);

  const getToken = () => {
    try {
      return localStorage.getItem("token") || localStorage.getItem("accessToken");
    } catch (error) {
      console.error("Error getting token:", error);
      return null;
    }
  };

  const generateRandomPassword = () => {
    const length = 12;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  };

  const initializeDashboard = async () => {
    // Set current date
    const date = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    setCurrentDate(date.toLocaleDateString('en-US', options));

    // Get user data
    const token = getToken();
    if (!token) {
      console.log("No token found, redirecting to login");
      navigate('/login');
      return;
    }

    try {
      const response = await axios.get(`${API_BASE_URL}/auth/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.user) {
        const userObj = response.data.user;
        setUserData(userObj);
        
        localStorage.setItem("user", JSON.stringify(userObj));
        localStorage.setItem("role", userObj.role);
        
        if (userObj.role === 'owner') {
          await loadShopkeepers();
        }
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const userObj = JSON.parse(storedUser);
        setUserData(userObj);
        if (userObj.role === 'owner') {
          await loadShopkeepers();
        }
      } else {
        navigate('/login');
      }
    }
  };

  const loadShopkeepers = async () => {
    try {
      setLoadingShopkeepers(true);
      const token = getToken();
      
      if (!token) {
        setMessage({
          type: "error",
          text: "Authentication required. Please login again."
        });
        navigate('/login');
        return;
      }

      let response;
      try {
        // Try the specific shopkeepers endpoint first
        response = await axios.get(`${API_BASE_URL}/auth/shopkeepers`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (endpointError) {
        // Fallback to general users endpoint
        response = await axios.get(`${API_BASE_URL}/users?role=shopkeeper`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      let shopkeepersData = [];
      
      if (response.data.shopkeepers) {
        shopkeepersData = response.data.shopkeepers;
      } else if (response.data.data) {
        shopkeepersData = response.data.data;
      } else if (Array.isArray(response.data)) {
        shopkeepersData = response.data;
      } else if (response.data.users) {
        shopkeepersData = response.data.users;
      }

      // Filter to only show shopkeepers created by this owner
      const currentUserId = userData?.id || localStorage.getItem("userId");
      if (currentUserId) {
        shopkeepersData = shopkeepersData.filter(sk => 
          sk.ownerId === parseInt(currentUserId) || sk.createdBy === parseInt(currentUserId)
        );
      }

      setShopkeepers(shopkeepersData);

      if (shopkeepersData.length === 0) {
        setMessage({
          type: "info",
          text: "No shopkeepers found. Create your first shopkeeper to get started."
        });
      }

    } catch (error) {
      console.error("Error loading shopkeepers:", error);
      
      if (error.response?.status === 401) {
        setMessage({
          type: "error",
          text: "Session expired. Please login again."
        });
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setMessage({
          type: "warning",
          text: "Could not load shopkeepers. Please try again."
        });
        setShopkeepers([]);
      }
    } finally {
      setLoadingShopkeepers(false);
    }
  };

  const getMenuItems = () => {
    const baseItems = [
      {
        icon: <FiHome />,
        text: t('dashboard') || 'Dashboard',
        path: '/owner-dashboard',
        active: location.pathname === '/owner-dashboard',
        roles: ['owner', 'shopkeeper', 'admin']
      }
    ];

    if (userData?.role === 'owner') {
      baseItems.push({
        icon: <FiUsers />,
        text: t('shopkeepers') || 'Shopkeepers',
        path: '/owner-shopkeepers',
        active: location.pathname === '/owner-shopkeepers',
        badge: shopkeepers.length,
        roles: ['owner']
      });
    }

    baseItems.push(
      {
        icon: <FiShoppingCart />,
        text: t('sales') || 'Sales',
        path: '/sales',
        active: location.pathname === '/sales',
        roles: ['owner', 'shopkeeper', 'admin']
      },
      {
        icon: <FiBox />,
        text: t('products') || 'Products',
        path: '/products',
        active: location.pathname === '/products',
        roles: ['owner', 'shopkeeper', 'admin']
      },
      {
        icon: <FiHelpCircle />,
        text: t('help') || 'Help & Support',
        path: '/help',
        active: location.pathname === '/help',
        roles: ['owner', 'shopkeeper', 'admin']
      },
      {
        icon: <FiLogOut />,
        text: t('logout') || 'Logout',
        path: '/login',
        active: false,
        roles: ['owner', 'shopkeeper', 'admin']
      }
    );

    return baseItems.filter(item => 
      !item.roles || item.roles.includes(userData?.role?.toLowerCase() || '')
    );
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    await loadShopkeepers();
    setTimeout(() => {
      setIsLoading(false);
      setMessage({
        type: "success",
        text: "Dashboard refreshed successfully!"
      });
    }, 1000);
  };

  const handleNavigation = (path) => {
    if (path === '/login') {
      handleLogout();
    } else {
      navigate(path);
    }
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setUserData(null);
    navigate('/login');
  };

  const sendShopkeeperCredentials = async (shopkeeperData, password) => {
    try {
      const token = getToken();
      
      if (!token) {
        console.error("No token found for sending email");
        return false;
      }

      // Updated email data structure to match the backend EmailService
      const emailData = {
        to: shopkeeperData.email,
        firstName: shopkeeperData.firstName,
        lastName: shopkeeperData.lastName,
        password: password,
        ownerName: getUserFullName()
      };

      console.log("Sending email with data:", emailData);

      // Send email via backend API
      const response = await axios.post(
        `${API_BASE_URL}/email/send-credentials`,
        emailData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log("Email response:", response.data);
      return response.data.success === true;
    } catch (error) {
      console.error("Error sending email:", error);
      
      // Try alternative endpoint if the main one fails
      try {
        console.log("Trying alternative email endpoint...");
        const token = getToken(); // Get token again for the alternative endpoint
        if (!token) {
          console.error("No token available for alternative endpoint");
          return false;
        }
        
        const altResponse = await axios.post(
          `${API_BASE_URL}/auth/send-credentials`,
          {
            to: shopkeeperData.email,
            firstName: shopkeeperData.firstName,
            lastName: shopkeeperData.lastName,
            password: password,
            ownerName: getUserFullName()
          },
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
        return altResponse.data.success === true;
      } catch (altError) {
        console.error("Alternative email endpoint also failed:", altError);
        return false;
      }
    }
  };

  const handleCreateShopkeeper = async (e) => {
    e.preventDefault();
    
    // Validation
    if (newShopkeeper.password !== newShopkeeper.confirmPassword) {
      setMessage({
        type: "error",
        text: "Passwords do not match"
      });
      return;
    }

    if (newShopkeeper.password.length < 6) {
      setMessage({
        type: "error",
        text: "Password must be at least 6 characters long"
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newShopkeeper.email)) {
      setMessage({
        type: "error",
        text: "Please enter a valid email address"
      });
      return;
    }

    setCreatingShopkeeper(true);
    setMessage({ type: "", text: "" });

    try {
      const token = getToken();
      
      if (!token) {
        throw new Error("Authentication token not found");
      }

      const shopkeeperData = {
        firstName: newShopkeeper.firstName.trim(),
        lastName: newShopkeeper.lastName.trim(),
        email: newShopkeeper.email.trim().toLowerCase(),
        phoneNumber: newShopkeeper.phoneNumber.trim(),
        password: newShopkeeper.password,
        sendEmail: newShopkeeper.sendEmail
      };

      console.log("Creating shopkeeper:", shopkeeperData);

      // First, create the shopkeeper account
      const response = await axios.post(
        `${API_BASE_URL}/auth/create-shopkeeper`,
        shopkeeperData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log("Create shopkeeper response:", response.data);

      if (response.data.message || response.data.shopkeeper) {
        const createdShopkeeper = response.data.shopkeeper || {
          firstName: shopkeeperData.firstName,
          lastName: shopkeeperData.lastName,
          email: shopkeeperData.email,
          phoneNumber: shopkeeperData.phoneNumber,
          id: response.data.id || Date.now()
        };

        // Send email with credentials if selected
        let emailSent = false;
        let emailError = null;
        
        if (newShopkeeper.sendEmail) {
          try {
            emailSent = await sendShopkeeperCredentials(shopkeeperData, shopkeeperData.password);
            if (!emailSent) {
              emailError = "Email service failed. Please check email configuration.";
            }
          } catch (emailErr) {
            console.error("Email sending error:", emailErr);
            emailError = emailErr.message;
          }
        }

        // Reset form
        setNewShopkeeper({
          firstName: "",
          lastName: "",
          email: "",
          phoneNumber: "",
          password: "",
          confirmPassword: "",
          sendEmail: true
        });
        setGeneratedPassword("");
        
        // Close modal
        setShowCreateShopkeeper(false);
        
        // Prepare success message
        let successMessage = `✅ Shopkeeper created successfully!\n\n`;
        successMessage += `📋 Details:\n`;
        successMessage += `• Name: ${createdShopkeeper.firstName} ${createdShopkeeper.lastName}\n`;
        successMessage += `• Email: ${createdShopkeeper.email}\n`;
        successMessage += `• Phone: ${createdShopkeeper.phoneNumber || 'N/A'}\n`;
        successMessage += `• Password: ${shopkeeperData.password}\n\n`;
        
        if (newShopkeeper.sendEmail) {
          if (emailSent) {
            successMessage += `📧 Login credentials have been sent to ${createdShopkeeper.email}.\n`;
            successMessage += `The shopkeeper can now login at: ${window.location.origin}/login`;
          } else {
            successMessage += `⚠️ Shopkeeper created but email failed to send.\n`;
            successMessage += `Error: ${emailError || 'Email service unavailable'}\n`;
            successMessage += `Please manually share these credentials with the shopkeeper.\n`;
            successMessage += `Login URL: ${window.location.origin}/login`;
          }
        } else {
          successMessage += `📝 Please manually share these credentials with the shopkeeper.\n`;
          successMessage += `Login URL: ${window.location.origin}/login`;
        }

        setMessage({
          type: "success",
          text: successMessage
        });

        // Reload shopkeepers list
        await loadShopkeepers();

        // Auto-clear success message after 10 seconds
        setTimeout(() => {
          setMessage({ type: "", text: "" });
        }, 10000);

      } else {
        throw new Error(response.data.error || "Failed to create shopkeeper");
      }

    } catch (error) {
      console.error("Error creating shopkeeper:", error);
      
      let errorMessage = "Failed to create shopkeeper. Please try again.";
      
      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = error.response.data.error || "Validation error. Please check your input.";
        } else if (error.response.status === 401) {
          errorMessage = "Session expired. Please login again.";
          setTimeout(() => handleLogout(), 2000);
        } else if (error.response.status === 403) {
          errorMessage = "Only business owners can create shopkeepers.";
        } else if (error.response.status === 409) {
          errorMessage = "Email already registered. Please use a different email.";
        } else {
          errorMessage = `Error: ${error.response.status} - ${error.response.data?.error || error.response.data?.message}`;
        }
      }
      
      setMessage({
        type: "error",
        text: errorMessage
      });
    } finally {
      setCreatingShopkeeper(false);
    }
  };

  const handleGeneratePassword = () => {
    const password = generateRandomPassword();
    setNewShopkeeper({
      ...newShopkeeper,
      password: password,
      confirmPassword: password
    });
    setGeneratedPassword(password);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewShopkeeper({
      ...newShopkeeper,
      [name]: type === 'checkbox' ? checked : value
    });
    if (message.text) {
      setMessage({ type: "", text: "" });
    }
  };

  const filteredShopkeepers = shopkeepers.filter(shopkeeper => {
    const matchesSearch = searchQuery === "" || 
      shopkeeper.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shopkeeper.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shopkeeper.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shopkeeper.phoneNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTab = activeTab === "all" || 
      (activeTab === "active" && shopkeeper.status !== "inactive") ||
      (activeTab === "inactive" && shopkeeper.status === "inactive");
    
    return matchesSearch && matchesTab;
  });

  const activeShopkeepers = shopkeepers.filter(s => s.status !== "inactive");
  const inactiveShopkeepers = shopkeepers.filter(s => s.status === "inactive");

  const statsData = [
    {
      title: 'Total Sales',
      value: "4,820,000 Tsh",
      change: "+12.5%",
      icon: <FiDollarSign />,
      color: "blue",
      trend: "up"
    },
    {
      title: 'Total Products',
      value: "24",
      change: "+15.3%",
      icon: <FiPackage />,
      color: "green",
      trend: "up"
    },
    {
      title: 'Active Shopkeepers',
      value: activeShopkeepers.length.toString(),
      change: activeShopkeepers.length > 0 ? "+" + activeShopkeepers.length : "0",
      icon: <FiUsers />,
      color: "purple",
      trend: "up"
    },
    {
      title: 'Total Revenue',
      value: "12,450,000 Tsh",
      change: "+8.2%",
      icon: <FiBarChart2 />,
      color: "orange",
      trend: "up"
    },
  ];

  const getUserFullName = () => {
    if (!userData) return "";
    return `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
  };

  const getUserDisplayName = () => {
    const fullName = getUserFullName();
    if (fullName) return fullName;
    if (userData?.email) return userData.email.split('@')[0];
    return "User";
  };

  const getUserRole = () => {
    if (!userData) return "User";
    const role = userData.role?.toLowerCase();
    switch(role) {
      case 'owner': return "Business Owner";
      case 'shopkeeper': return "Shopkeeper";
      case 'admin': return "Administrator";
      default: return role || "User";
    }
  };

  const getRoleBadgeClass = () => {
    const role = userData?.role?.toLowerCase();
    switch(role) {
      case 'owner': return "bg-blue-100 text-blue-800";
      case 'shopkeeper': return "bg-green-100 text-green-800";
      case 'admin': return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getUserInitials = () => {
    if (!userData) return "U";
    const firstName = userData.firstName || '';
    const lastName = userData.lastName || '';
    if (firstName && lastName) return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    if (firstName) return firstName.charAt(0).toUpperCase();
    if (lastName) return lastName.charAt(0).toUpperCase();
    if (userData.email) return userData.email.charAt(0).toUpperCase();
    return "U";
  };

  const viewShopkeeperDetails = (shopkeeper) => {
    const details = `
🏪 SHOPKEEPER DETAILS

👤 Name: ${shopkeeper.firstName} ${shopkeeper.lastName}
📧 Email: ${shopkeeper.email}
📞 Phone: ${shopkeeper.phoneNumber || 'Not provided'}
🆔 ID: ${shopkeeper.id}
👑 Role: ${shopkeeper.role || 'Shopkeeper'}
📊 Status: ${shopkeeper.status || 'Active'}
📅 Created: ${shopkeeper.createdAt ? new Date(shopkeeper.createdAt).toLocaleDateString() : 'Not available'}
👨‍💼 Owner ID: ${shopkeeper.ownerId || 'N/A'}

📝 Additional Info:
${shopkeeper.additionalInfo || 'No additional information available.'}
    `;
    alert(details);
  };

  const resetShopkeeperPassword = async (shopkeeper) => {
    if (window.confirm(`Reset password for ${shopkeeper.firstName} ${shopkeeper.lastName}?\n\nA new password will be generated and sent to their email.`)) {
      try {
        const token = getToken();
        const newPassword = generateRandomPassword();
        
        // First update the password in the backend
        const updateResponse = await axios.put(
          `${API_BASE_URL}/auth/shopkeepers/${shopkeeper.id}/password`,
          { newPassword },
          { headers: { 'Authorization': `Bearer ${token}` } }
        );

        if (updateResponse.data.success || updateResponse.data.message) {
          // Then send the email with new password
          const emailSent = await sendShopkeeperCredentials(shopkeeper, newPassword);
          
          setMessage({
            type: "success",
            text: `✅ Password reset successful!\n\nNew password: ${newPassword}\n\n${emailSent ? 'Password has been sent to shopkeeper\'s email.' : 'Email failed to send. Please manually share the password.'}`
          });
        }
      } catch (error) {
        console.error("Error resetting password:", error);
        setMessage({
          type: "error",
          text: "Failed to reset password. Please try again."
        });
      }
    }
  };

  const toggleShopkeeperStatus = async (shopkeeper) => {
    const newStatus = shopkeeper.status === 'inactive' ? 'active' : 'inactive';
    const action = newStatus === 'active' ? 'activate' : 'deactivate';
    
    if (window.confirm(`Are you sure you want to ${action} ${shopkeeper.firstName} ${shopkeeper.lastName}?`)) {
      try {
        const token = getToken();
        const response = await axios.put(
          `${API_BASE_URL}/auth/shopkeepers/${shopkeeper.id}/status`,
          { status: newStatus },
          { headers: { 'Authorization': `Bearer ${token}` } }
        );

        if (response.data.success || response.data.message) {
          setMessage({
            type: "success",
            text: `✅ Shopkeeper ${action}d successfully!`
          });
          await loadShopkeepers();
        }
      } catch (error) {
        console.error("Error updating status:", error);
        setMessage({
          type: "error",
          text: "Failed to update status. Please try again."
        });
      }
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Message Display */}
      {message.text && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-md ${
          message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-800' :
          message.type === 'error' ? 'bg-red-50 border border-red-200 text-red-800' :
          message.type === 'warning' ? 'bg-yellow-50 border border-yellow-200 text-yellow-800' :
          'bg-blue-50 border border-blue-200 text-blue-800'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start">
              {message.type === 'success' && <FiCheckCircle className="text-green-500 mt-0.5 mr-2 flex-shrink-0" />}
              {message.type === 'error' && <FiAlertCircle className="text-red-500 mt-0.5 mr-2 flex-shrink-0" />}
              <p className="text-sm font-medium whitespace-pre-line">{message.text}</p>
            </div>
            <button
              onClick={() => setMessage({ type: "", text: "" })}
              className="ml-4 text-gray-500 hover:text-gray-700"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-blue-700 text-white rounded-lg shadow-lg"
      >
        {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex">
        {/* SIDEBAR */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-blue-900 to-blue-800 text-white p-6
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:translate-x-0
        `}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Dashboard</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 hover:bg-blue-700 rounded-lg"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3 mb-6 p-3 bg-blue-800 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center font-semibold text-lg">
              {getUserInitials()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate text-lg">{getUserDisplayName()}</p>
              <div className="mt-1">
                <span className={`text-xs px-2 py-1 rounded-full ${getRoleBadgeClass()}`}>
                  {getUserRole()}
                </span>
                {userData?.ownerId && (
                  <p className="text-xs text-blue-300 mt-1">
                    Owner ID: {userData.ownerId}
                  </p>
                )}
              </div>
            </div>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item, index) => (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`
                  flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors duration-200 relative
                  ${item.active ? 'bg-blue-700 text-white' : 'hover:bg-blue-700 hover:bg-opacity-50 text-blue-100'}
                `}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium flex-1">{item.text}</span>
                {item.badge !== undefined && (
                  <span className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
                {item.active && !item.badge && (
                  <div className="ml-2 w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
            ))}
          </nav>

          {userData?.role === 'owner' && (
            <div className="mt-6 pt-6 border-t border-blue-700">
              <button
                onClick={() => setShowCreateShopkeeper(true)}
                className="w-full flex items-center justify-center gap-2 p-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
              >
                <FiUserPlus size={18} />
                <span>Create Shopkeeper</span>
              </button>
            </div>
          )}

          <div className="absolute bottom-6 left-6 right-6">
            <div className="text-center text-blue-200 text-sm">
              <p>IMS v2.0</p>
              <p className="text-xs mt-1">© {new Date().getFullYear()} Inventory Management System</p>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="flex-1 min-h-screen overflow-x-hidden">
          {/* TOP BAR */}
          <header className="bg-white shadow px-4 sm:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
                <div className="flex items-center mt-1">
                  <FiCalendar className="h-4 w-4 text-gray-500 mr-2" />
                  <span className="text-sm text-gray-600">{currentDate}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {userData?.role === 'owner' && (
                  <button
                    onClick={() => setShowCreateShopkeeper(true)}
                    className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                  >
                    <FiUserPlus className="h-4 w-4" />
                    <span className="text-sm font-medium">Add Shopkeeper</span>
                  </button>
                )}
                
                <button
                  onClick={handleRefresh}
                  className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                >
                  <FiRefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium">Refresh</span>
                </button>
                
                <div className="flex items-center space-x-3">
                  <div className="hidden sm:block text-right">
                    <p className="font-semibold text-gray-800">{getUserDisplayName()}</p>
                    <div className={`text-xs px-2 py-0.5 rounded-full ${getRoleBadgeClass()} inline-block`}>
                      {getUserRole()}
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                    {getUserInitials()}
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* MAIN CONTENT */}
          <main className="p-4 sm:p-6">
            {/* Welcome Banner */}
            <div className="mb-6">
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-4 sm:p-6 text-white">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold mb-2">
                      Welcome Back, {getUserDisplayName()}!
                    </h2>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-blue-100">
                        {getUserFullName()}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full ${getRoleBadgeClass()}`}>
                        {getUserRole()}
                      </span>
                    </div>
                    <p className="text-blue-100">
                      Here's what's happening with your store today.
                    </p>
                  </div>
                  {userData?.ownerId && (
                    <div className="text-sm">
                      <p className="text-blue-200">Owner ID: {userData.ownerId}</p>
                      <p className="text-blue-200 mt-1">Shopkeepers: {shopkeepers.length}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {statsData.map((stat, index) => (
                <div key={index} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2 rounded-lg ${
                      stat.color === 'blue' ? 'bg-blue-50' :
                      stat.color === 'green' ? 'bg-green-50' :
                      stat.color === 'purple' ? 'bg-purple-50' :
                      'bg-orange-50'
                    }`}>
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

            {/* Shopkeeper Management Section */}
            {userData?.role === 'owner' && (
              <div className="bg-white rounded-xl border-2 border-blue-100 p-4 sm:p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-md text-sm font-semibold mr-2">
                        Shopkeepers Management
                      </span>
                      <span className="font-normal text-gray-600 text-sm sm:text-base">
                        Manage your shopkeepers
                      </span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Active: {activeShopkeepers.length} | 
                      Inactive: {inactiveShopkeepers.length} | 
                      Total: {shopkeepers.length}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => setShowCreateShopkeeper(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                  >
                    <FiUserPlus className="h-4 w-4" />
                    <span className="text-sm font-medium">New Shopkeeper</span>
                  </button>
                </div>

                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="flex-1 relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search shopkeepers by name, email, or phone..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setActiveTab("all")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        activeTab === "all" 
                          ? "bg-blue-600 text-white" 
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      All ({shopkeepers.length})
                    </button>
                    <button
                      onClick={() => setActiveTab("active")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        activeTab === "active" 
                          ? "bg-green-600 text-white" 
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Active ({activeShopkeepers.length})
                    </button>
                    <button
                      onClick={() => setActiveTab("inactive")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        activeTab === "inactive" 
                          ? "bg-red-600 text-white" 
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Inactive ({inactiveShopkeepers.length})
                    </button>
                  </div>
                </div>

                {/* Loading State */}
                {loadingShopkeepers ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading shopkeepers...</span>
                  </div>
                ) : (
                  <>
                    {/* Shopkeepers List */}
                    {filteredShopkeepers.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead>
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shopkeeper</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {filteredShopkeepers.map((shopkeeper) => (
                              <tr key={shopkeeper.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3">
                                  <div className="flex items-center">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold mr-3">
                                      {shopkeeper.firstName?.charAt(0)}{shopkeeper.lastName?.charAt(0)}
                                    </div>
                                    <div>
                                      <p className="font-medium text-gray-900">{shopkeeper.firstName} {shopkeeper.lastName}</p>
                                      <p className="text-xs text-gray-500">ID: {shopkeeper.id}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex flex-col space-y-1">
                                    <div className="flex items-center">
                                      <FiMail className="h-3 w-3 text-gray-400 mr-1" />
                                      <p className="text-sm text-gray-900 truncate max-w-xs">{shopkeeper.email}</p>
                                    </div>
                                    {shopkeeper.phoneNumber && (
                                      <div className="flex items-center">
                                        <FiPhone className="h-3 w-3 text-gray-400 mr-1" />
                                        <p className="text-xs text-gray-500">{shopkeeper.phoneNumber}</p>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                                    shopkeeper.status === 'inactive' 
                                      ? 'bg-red-100 text-red-800' 
                                      : 'bg-green-100 text-green-800'
                                  }`}>
                                    {shopkeeper.status === 'inactive' ? (
                                      <>
                                        <FiClock className="mr-1" size={10} />
                                        Inactive
                                      </>
                                    ) : (
                                      <>
                                        <FiCheckCircle className="mr-1" size={10} />
                                        Active
                                      </>
                                    )}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <p className="text-sm text-gray-900">
                                    {shopkeeper.createdAt ? new Date(shopkeeper.createdAt).toLocaleDateString() : 'N/A'}
                                  </p>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => viewShopkeeperDetails(shopkeeper)}
                                      className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 flex items-center"
                                    >
                                      <FiEdit className="mr-1" size={12} />
                                      View
                                    </button>
                                    <button
                                      onClick={() => resetShopkeeperPassword(shopkeeper)}
                                      className="px-3 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 flex items-center"
                                    >
                                      <FiKey className="mr-1" size={12} />
                                      Reset Pass
                                    </button>
                                    <button
                                      onClick={() => toggleShopkeeperStatus(shopkeeper)}
                                      className={`px-3 py-1 text-xs rounded flex items-center ${
                                        shopkeeper.status === 'inactive'
                                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                          : 'bg-red-100 text-red-700 hover:bg-red-200'
                                      }`}
                                    >
                                      {shopkeeper.status === 'inactive' ? 'Activate' : 'Deactivate'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <FiUsers className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          {searchQuery ? 'No matching shopkeepers found' : 'No Shopkeepers Found'}
                        </h3>
                        <p className="text-gray-500 mb-6">
                          {searchQuery 
                            ? 'Try a different search term or create a new shopkeeper.'
                            : 'You haven\'t created any shopkeepers yet.'}
                        </p>
                        <button
                          onClick={() => {
                            setSearchQuery("");
                            setShowCreateShopkeeper(true);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <FiUserPlus className="inline mr-2" />
                          Create Your First Shopkeeper
                        </button>
                      </div>
                    )}

                    {/* Summary Stats */}
                    {filteredShopkeepers.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="flex justify-between items-center text-sm text-gray-600">
                          <div>
                            Showing {filteredShopkeepers.length} of {shopkeepers.length} shopkeepers
                          </div>
                          <div className="flex space-x-4">
                            <span className="flex items-center">
                              <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                              Active: {activeShopkeepers.length}
                            </span>
                            <span className="flex items-center">
                              <div className="w-2 h-2 rounded-full bg-red-500 mr-1"></div>
                              Inactive: {inactiveShopkeepers.length}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Recent Activity */}
            <div className="bg-white rounded-xl border-2 border-blue-100 p-4 sm:p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Recent Activity
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                      <FiUsers />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Shopkeepers Created</p>
                      <p className="text-sm text-gray-500">{shopkeepers.length} total shopkeepers</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">{activeShopkeepers.length} active</p>
                    <p className="text-sm text-gray-500">{inactiveShopkeepers.length} inactive</p>
                  </div>
                </div>
                {shopkeepers.slice(0, 3).map((shopkeeper, index) => (
                  <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 mr-3">
                        {shopkeeper.firstName?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{shopkeeper.firstName} {shopkeeper.lastName}</p>
                        <p className="text-sm text-gray-500">Created on {shopkeeper.createdAt ? new Date(shopkeeper.createdAt).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      shopkeeper.status === 'inactive' 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {shopkeeper.status === 'inactive' ? 'Inactive' : 'Active'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </main>

          {/* FOOTER */}
          <footer className="bg-white border-t border-gray-200 px-4 sm:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-center sm:text-left">
              <div className="text-gray-600 text-sm mb-2 sm:mb-0">
                © {new Date().getFullYear()} Inventory Management System. All rights reserved.
              </div>
              <div className="text-xs text-gray-500">
                <span className="hidden sm:inline">•</span>
                <span className="mx-2">Version 2.0.1</span>
                {userData?.role === 'owner' && (
                  <>
                    <span className="hidden sm:inline">•</span>
                    <span className="mx-2">Shopkeepers: {shopkeepers.length}</span>
                  </>
                )}
                <span className="hidden sm:inline">•</span>
                <span className="mx-2">
                  {getUserDisplayName()} ({getUserRole()})
                </span>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Create Shopkeeper Modal */}
      {showCreateShopkeeper && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Create New Shopkeeper</h3>
                <button
                  onClick={() => setShowCreateShopkeeper(false)}
                  className="text-gray-400 hover:text-gray-600"
                  disabled={creatingShopkeeper}
                >
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateShopkeeper}>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={newShopkeeper.firstName}
                        onChange={handleInputChange}
                        required
                        disabled={creatingShopkeeper}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                        placeholder="John"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={newShopkeeper.lastName}
                        onChange={handleInputChange}
                        required
                        disabled={creatingShopkeeper}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                        placeholder="Doe"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={newShopkeeper.email}
                      onChange={handleInputChange}
                      required
                      disabled={creatingShopkeeper}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                      placeholder="shopkeeper@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={newShopkeeper.phoneNumber}
                      onChange={handleInputChange}
                      required
                      disabled={creatingShopkeeper}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                      placeholder="+255 123 456 789"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-sm font-medium text-gray-700">
                        Password *
                      </label>
                      <button
                        type="button"
                        onClick={handleGeneratePassword}
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        Generate Secure Password
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={newShopkeeper.password}
                        onChange={handleInputChange}
                        required
                        disabled={creatingShopkeeper}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 pr-10"
                        placeholder="••••••••"
                        minLength="6"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={newShopkeeper.confirmPassword}
                        onChange={handleInputChange}
                        required
                        disabled={creatingShopkeeper}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 pr-10"
                        placeholder="••••••••"
                        minLength="6"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showConfirmPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="sendEmail"
                      name="sendEmail"
                      checked={newShopkeeper.sendEmail}
                      onChange={handleInputChange}
                      disabled={creatingShopkeeper}
                      className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="sendEmail" className="ml-2 text-sm text-gray-700">
                      Send login credentials via email
                    </label>
                  </div>

                  {generatedPassword && (
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-green-700 font-medium">
                        Generated Password: <span className="font-mono">{generatedPassword}</span>
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        This password has been auto-filled in both password fields.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateShopkeeper(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    disabled={creatingShopkeeper}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingShopkeeper}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center"
                  >
                    {creatingShopkeeper ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Creating...
                      </>
                    ) : (
                      <>
                        <FiUserPlus className="mr-2" />
                        Create Shopkeeper
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Note:</strong> When "Send login credentials via email" is checked, 
                  the shopkeeper will receive an email with their login details. Otherwise, 
                  you'll need to manually share the credentials with them.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <div className="text-gray-700 font-medium">Refreshing data...</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;