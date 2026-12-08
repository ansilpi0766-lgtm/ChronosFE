import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { api } from "../Services/api";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to checkout after login if required
  const redirectTo = location.state?.from || "/";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const token = response.data?.token;
      const user = response.data?.user;

      if (!token) {
        throw new Error(
          "Authentication token was not received from the server.",
        );
      }

      // Save fresh login credentials
      localStorage.setItem("token", token);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      // Verify token was saved
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        throw new Error("Unable to save authentication token.");
      }

      console.log("LOGIN SUCCESS");
      console.log("Token saved:", !!savedToken);
      console.log("User:", user);

      toast.success("Login successful!");

      // Return to previous page
      navigate(redirectTo, {
        replace: true,
      });
    } catch (error) {
      console.error("LOGIN ERROR:", error.response?.data || error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FFFDF8] px-4 sm:px-6 py-10 sm:py-14 md:py-16">
      <div className="w-full max-w-md bg-white px-5 py-8 sm:px-8 sm:py-10 md:px-10 shadow-lg sm:shadow-xl rounded-lg sm:rounded-xl">
        {/* BRAND */}
        <h1 className="text-2xl sm:text-3xl font-bold text-[#421713] text-center tracking-[4px] sm:tracking-[5px]">
          CHRONOS
        </h1>

        {/* HEADING */}
        <h2 className="text-xl sm:text-2xl font-semibold text-center mt-6 sm:mt-8 text-gray-800">
          Welcome Back
        </h2>

        <p className="text-xs sm:text-sm text-gray-500 text-center mt-2 mb-7 sm:mb-8">
          Login to continue your shopping.
        </p>

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
              className="w-full border border-gray-300 rounded-md px-3 sm:px-4 py-3 text-sm outline-none focus:border-[#421713] focus:ring-1 focus:ring-[#421713] transition"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
              className="w-full border border-gray-300 rounded-md px-3 sm:px-4 py-3 text-sm outline-none focus:border-[#421713] focus:ring-1 focus:ring-[#421713] transition"
            />
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#421713] text-white py-3 sm:py-3.5 rounded-md text-xs sm:text-sm font-semibold tracking-wider hover:bg-[#5a241e] transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>
        </form>

        {/* REGISTER LINK */}
        <p className="text-center text-xs sm:text-sm text-gray-600 mt-6 sm:mt-7 leading-6">
          Don't have an account?{" "}
          <Link
            to="/register"
            state={{ from: redirectTo }}
            className="text-[#421713] font-semibold hover:underline"
          >
            Create Account
          </Link>
        </p>

        {/* FOOTER */}
        <p className="text-center text-[9px] sm:text-[10px] text-gray-400 tracking-wider mt-8">
          CHRONOS · TIMELESS ELEGANCE
        </p>
      </div>
    </div>
  );
};

export default Login;
