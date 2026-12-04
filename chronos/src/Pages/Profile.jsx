import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  LogOut,
  Package,
  CalendarDays,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";
import { api } from "../Services/api";

const Profile = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Format price in AED
  const formatPrice = (price) =>
    `AED ${Number(price || 0).toLocaleString("en-AE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // Fetch customer orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders/my-orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setError(err.response?.data?.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    toast.success("Logged out successfully!");
    navigate("/login", { replace: true });
  };

  // Order status styling
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-700";

      case "shipped":
        return "bg-blue-100 text-blue-700";

      case "processing":
        return "bg-yellow-100 text-yellow-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF8] px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 md:pt-32 pb-10 sm:pb-14">
      <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
        {/* PROFILE DETAILS */}
        <div className="overflow-hidden rounded-xl sm:rounded-2xl bg-white shadow-lg">
          {/* Profile Header */}
          <div className="bg-[#421713] px-5 py-8 sm:px-8 sm:py-10 text-center text-[#FFEDD0]">
            <div className="mx-auto flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#FFEDD0] text-[#421713]">
              <User size={32} className="sm:hidden" />
              <User size={38} className="hidden sm:block" />
            </div>

            <h1 className="mt-4 text-xl sm:text-2xl font-semibold">
              My Profile
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-[#FFEDD0]/70">
              Welcome to CHRONOS
            </p>
          </div>

          {/* Profile Information */}
          <div className="space-y-5 sm:space-y-6 p-5 sm:p-7 md:p-8">
            {/* Name */}
            <div>
              <p className="mb-2 text-xs sm:text-sm text-gray-500">Full Name</p>

              <div className="flex min-w-0 items-center gap-3 rounded-lg bg-gray-50 p-3 sm:p-4">
                <User size={19} className="shrink-0 text-[#421713]" />

                <p className="min-w-0 break-words text-sm sm:text-base text-gray-800">
                  {user.name || "Name not available"}
                </p>
              </div>
            </div>

            {/* Email */}
            <div>
              <p className="mb-2 text-xs sm:text-sm text-gray-500">
                Email Address
              </p>

              <div className="flex min-w-0 items-center gap-3 rounded-lg bg-gray-50 p-3 sm:p-4">
                <Mail size={19} className="shrink-0 text-[#421713]" />

                <p className="min-w-0 break-all text-sm sm:text-base text-gray-800">
                  {user.email || "Email not available"}
                </p>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#421713] py-3 sm:py-3.5 text-sm sm:text-base font-semibold text-white transition hover:bg-[#5a241e]"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>

        {/* MY ORDERS */}
        <div className="rounded-xl sm:rounded-2xl bg-white p-4 sm:p-6 md:p-8 shadow-lg">
          {/* Orders Header */}
          <div className="mb-6 sm:mb-7 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-semibold text-[#421713]">
                My Orders
              </h2>

              <p className="mt-1 text-xs sm:text-sm text-gray-500">
                Track your purchases and order history
              </p>
            </div>

            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-[#FFF4E8] text-[#421713]">
              <ShoppingBag size={21} className="sm:hidden" />
              <ShoppingBag size={23} className="hidden sm:block" />
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="py-10 sm:py-12 text-center">
              <RefreshCw
                className="mx-auto animate-spin text-[#421713]"
                size={28}
              />

              <p className="mt-3 text-sm text-gray-500">
                Loading your orders...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-lg bg-red-50 p-4 sm:p-5 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                onClick={fetchOrders}
                className="mt-3 text-sm font-semibold text-[#421713] underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty Orders */}
          {!loading && !error && orders.length === 0 && (
            <div className="py-10 sm:py-12 text-center">
              <Package size={42} className="mx-auto text-gray-300" />

              <h3 className="mt-4 text-base sm:text-lg font-semibold text-gray-700">
                No Orders Yet
              </h3>

              <p className="mt-2 text-xs sm:text-sm text-gray-500">
                Your purchases will appear here.
              </p>

              <button
                onClick={() => navigate("/Collection")}
                className="mt-5 rounded-lg bg-[#421713] px-5 sm:px-6 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#5a241e]"
              >
                Explore Collections
              </button>
            </div>
          )}

          {/* Order List */}
          {!loading && !error && orders.length > 0 && (
            <div className="space-y-4 sm:space-y-5">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-5 transition hover:border-[#D6A15C]"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                    <div className="min-w-0">
                      <p className="text-[10px] sm:text-xs text-gray-500">
                        Order ID
                      </p>

                      <p className="mt-1 break-all text-xs sm:text-sm font-semibold text-[#421713]">
                        #{order._id?.slice(-8).toUpperCase()}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  {/* Order Date */}
                  <div className="mt-4 flex items-center gap-2 text-xs sm:text-sm text-gray-500">
                    <CalendarDays size={15} className="shrink-0" />

                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "Date not available"}
                  </div>

                  {/* Products */}
                  <div className="mt-4 sm:mt-5 space-y-3">
                    {order.products?.map((item, index) => {
                      const product = item.product;

                      return (
                        <div
                          key={product?._id || index}
                          className="flex min-w-0 items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs sm:text-sm font-medium text-gray-800">
                              {product?.name || "Product unavailable"}
                            </p>

                            <p className="mt-1 text-[10px] sm:text-xs text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 text-xs sm:text-sm font-medium text-gray-700">
                            {product?.price != null
                              ? formatPrice(product.price * item.quantity)
                              : ""}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Total */}
                  <div className="mt-4 sm:mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <p className="text-xs sm:text-sm font-semibold text-gray-600">
                      Total Amount
                    </p>

                    <p className="text-sm sm:text-lg font-bold text-[#421713] text-right">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
