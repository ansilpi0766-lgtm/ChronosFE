import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { api } from "../Services/api";
import { toast } from "react-toastify";

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect after registration
  const redirectTo = location.state?.from || "/";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      toast.success("Registration successful!");

      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FFFDF8] px-4 sm:px-6 py-10 sm:py-14 md:py-16">
      {/* REGISTER CARD */}
      <div className="w-full max-w-md bg-white px-5 py-8 sm:px-8 sm:py-10 md:px-10 shadow-lg sm:shadow-xl rounded-lg sm:rounded-xl">
        {/* BRAND */}
        <h1 className="text-2xl sm:text-3xl font-bold text-[#421713] text-center tracking-[4px] sm:tracking-[5px]">
          CHRONOS
        </h1>

        {/* HEADING */}
        <h2 className="text-xl sm:text-2xl font-semibold text-center mt-6 sm:mt-8 text-gray-800">
          Create Account
        </h2>

        <p className="text-xs sm:text-sm text-gray-500 text-center mt-2 mb-7 sm:mb-8">
          Join us and discover timeless style.
        </p>

        {/* REGISTER FORM */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* FULL NAME */}
          <div>
            <label
              htmlFor="name"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
            >
              Full Name
            </label>

            <input
              id="name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
              className="w-full border border-gray-300 rounded-md px-3 sm:px-4 py-3 text-sm outline-none focus:border-[#421713] focus:ring-1 focus:ring-[#421713] transition"
            />
          </div>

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
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={6}
              required
              className="w-full border border-gray-300 rounded-md px-3 sm:px-4 py-3 text-sm outline-none focus:border-[#421713] focus:ring-1 focus:ring-[#421713] transition"
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
            >
              Confirm Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={6}
              required
              className="w-full border border-gray-300 rounded-md px-3 sm:px-4 py-3 text-sm outline-none focus:border-[#421713] focus:ring-1 focus:ring-[#421713] transition"
            />
          </div>

          {/* CREATE ACCOUNT */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#421713] text-white py-3 sm:py-3.5 rounded-md text-xs sm:text-sm font-semibold tracking-wider hover:bg-[#5a241e] transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>
        </form>

        {/* LOGIN LINK */}
        <p className="text-center text-xs sm:text-sm text-gray-600 mt-6 sm:mt-7 leading-6">
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from: redirectTo }}
            className="text-[#421713] font-semibold hover:underline"
          >
            Login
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

export default Register;
