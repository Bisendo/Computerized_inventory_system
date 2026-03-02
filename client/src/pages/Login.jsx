import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../Components/Navbar";
import { FiMail, FiLock, FiAlertCircle } from "react-icons/fi";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "", // Changed from identifier to email
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate form
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      console.log("Attempting login with:", { email: formData.email });
      
      const res = await axios.post("http://localhost:4001/auth/login", {
        email: formData.email,
        password: formData.password,
      });

      console.log("Login response:", res.data);

      const { token, user } = res.data;

      if (!token) {
        throw new Error("No token received from server");
      }

      if (!user) {
        throw new Error("No user data received from server");
      }

      // ✅ Save everything correctly
      localStorage.setItem("token", token); // Store as token
      localStorage.setItem("accessToken", token); // Also store as accessToken
      localStorage.setItem("userId", user.id);
      localStorage.setItem("firstName", user.firstName || "");
      localStorage.setItem("lastName", user.lastName || "");
      localStorage.setItem("email", user.email || "");
      localStorage.setItem("role", user.role || "user"); // Always use 'role'
      localStorage.setItem("ownerId", user.ownerId || null);

      // Store user object as JSON for easy access
      localStorage.setItem("user", JSON.stringify({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        ownerId: user.ownerId
      }));

      console.log("User data saved to localStorage:", {
        role: user.role,
        ownerId: user.ownerId,
        token: token ? "Token saved" : "No token"
      });

      // Set axios default header for future requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Role-based routing - IMPORTANT: Use 'owner' not 'storekeeper'
      const userRole = user.role.toLowerCase();
      
      switch(userRole) {
        case 'owner':
          console.log("Redirecting to owner dashboard");
          navigate("/owner-dashboard");
          break;
        case 'shopkeeper':
          console.log("Redirecting to shopkeeper dashboard");
          navigate("/shopkeeper-dashboard");
          break;
        case 'admin':
          console.log("Redirecting to admin dashboard");
          navigate("/admin-dashboard");
          break;
        default:
          console.log("Redirecting to default dashboard for role:", userRole);
          navigate("/owner-dashboard");
      }

    } catch (err) {
      console.error("Login error details:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });

      let errorMessage = "Login Failed";

      if (err.response) {
        // Server responded with error
        if (err.response.status === 401) {
          errorMessage = "Invalid email or password";
        } else if (err.response.status === 404) {
          errorMessage = "User not found";
        } else if (err.response.status === 400) {
          errorMessage = err.response.data.error || "Bad request";
        } else if (err.response.data?.error) {
          errorMessage = err.response.data.error;
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        }
      } else if (err.request) {
        // Request was made but no response
        errorMessage = "Network error. Please check your connection.";
      } else {
        // Something else happened
        errorMessage = err.message || "An unexpected error occurred";
      }

      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Test function to check localStorage
  const testLocalStorage = () => {
    console.log("Current localStorage contents:");
    console.log("token:", localStorage.getItem("token"));
    console.log("accessToken:", localStorage.getItem("accessToken"));
    console.log("userId:", localStorage.getItem("userId"));
    console.log("role:", localStorage.getItem("role"));
    console.log("user:", localStorage.getItem("user"));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <Navbar />

      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 sm:p-12">
     

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-600">
              Sign in to your account to continue
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <FiAlertCircle className="text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
              <label className="mb-2 font-medium text-gray-700 block flex items-center gap-2">
                <FiMail className="text-gray-400" />
                Email Address
              </label>
              <input
                type="email"
                name="email" // Changed from identifier to email
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full transition disabled:opacity-50"
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-medium text-gray-700 flex items-center gap-2">
                  <FiLock className="text-gray-400" />
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full transition disabled:opacity-50"
                required
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 rounded-lg font-semibold shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-center">
              <span className="text-gray-700">Don't have an account? </span>
              <button
                onClick={() => navigate("/register")}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Create account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;