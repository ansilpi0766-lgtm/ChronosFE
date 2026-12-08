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
  Receipt,
} from "lucide-react";
import { toast } from "react-toastify";
import { api } from "../Services/api";
import { useCart } from "../Context/CartContext";

const Profile = () => {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  });

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatPrice = (price) =>
    `AED ${Number(price || 0).toLocaleString("en-AE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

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

  // LOGOUT
  const handleLogout = () => {
    // Clear cart from React state and localStorage
    clearCart();

    // Remove customer login details
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser({});

    toast.success("Logged out successfully!");

    // Redirect to login page
    navigate("/login", { replace: true });
  };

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

  const openReceipt = (sessionId) => {
    if (!sessionId) {
      toast.error("Receipt session is not available for this order.");
      return;
    }

    navigate(`/payment-success?session_id=${encodeURIComponent(sessionId)}`);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF8] px-4 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-14 md:pt-32 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
        {/* PROFILE DETAILS */}
        <div className="overflow-hidden rounded-xl bg-white shadow-lg sm:rounded-2xl">
          <div className="bg-[#421713] px-5 py-8 text-center text-[#FFEDD0] sm:px-8 sm:py-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEDD0] text-[#421713] sm:h-20 sm:w-20">
              <User size={32} className="sm:hidden" />
              <User size={38} className="hidden sm:block" />
            </div>

            <h1 className="mt-4 text-xl font-semibold sm:text-2xl">
              My Profile
            </h1>

            <p className="mt-2 text-xs text-[#FFEDD0]/70 sm:text-sm">
              Welcome to CHRONOS
            </p>
          </div>

          <div className="space-y-5 p-5 sm:space-y-6 sm:p-7 md:p-8">
            {/* NAME */}
            <div>
              <p className="mb-2 text-xs text-gray-500 sm:text-sm">Full Name</p>

              <div className="flex min-w-0 items-center gap-3 rounded-lg bg-gray-50 p-3 sm:p-4">
                <User size={19} className="shrink-0 text-[#421713]" />

                <p className="min-w-0 break-words text-sm text-gray-800 sm:text-base">
                  {user.name || "Name not available"}
                </p>
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <p className="mb-2 text-xs text-gray-500 sm:text-sm">
                Email Address
              </p>

              <div className="flex min-w-0 items-center gap-3 rounded-lg bg-gray-50 p-3 sm:p-4">
                <Mail size={19} className="shrink-0 text-[#421713]" />

                <p className="min-w-0 break-all text-sm text-gray-800 sm:text-base">
                  {user.email || "Email not available"}
                </p>
              </div>
            </div>

            {/* LOGOUT */}
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#421713] py-3 text-sm font-semibold text-white transition hover:bg-[#5a241e] sm:py-3.5 sm:text-base"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>

        {/* MY ORDERS */}
        <div className="rounded-xl bg-white p-4 shadow-lg sm:rounded-2xl sm:p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between gap-3 sm:mb-7">
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-[#421713] sm:text-2xl">
                My Orders
              </h2>

              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                Track your purchases and order history
              </p>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF4E8] text-[#421713] sm:h-12 sm:w-12">
              <ShoppingBag size={21} className="sm:hidden" />
              <ShoppingBag size={23} className="hidden sm:block" />
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="py-10 text-center sm:py-12">
              <RefreshCw
                className="mx-auto animate-spin text-[#421713]"
                size={28}
              />

              <p className="mt-3 text-sm text-gray-500">
                Loading your orders...
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-lg bg-red-50 p-4 text-center sm:p-5">
              <p className="text-sm text-red-600">{error}</p>

              <button
                onClick={fetchOrders}
                className="mt-3 text-sm font-semibold text-[#421713] underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY ORDERS */}
          {!loading && !error && orders.length === 0 && (
            <div className="py-10 text-center sm:py-12">
              <Package size={42} className="mx-auto text-gray-300" />

              <h3 className="mt-4 text-base font-semibold text-gray-700 sm:text-lg">
                No Orders Yet
              </h3>

              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                Your purchases will appear here.
              </p>

              <button
                onClick={() => navigate("/Collection")}
                className="mt-5 rounded-lg bg-[#421713] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#5a241e] sm:px-6 sm:text-sm"
              >
                Explore Collections
              </button>
            </div>
          )}

          {/* ORDER LIST */}
          {!loading && !error && orders.length > 0 && (
            <div className="space-y-4 sm:space-y-5">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-lg border border-gray-200 p-4 transition hover:border-[#D6A15C] sm:rounded-xl sm:p-5"
                >
                  {/* ORDER HEADER */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-500 sm:text-xs">
                        Order ID
                      </p>

                      <p className="mt-1 break-all text-xs font-semibold text-[#421713] sm:text-sm">
                        #{order._id?.slice(-8).toUpperCase()}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize sm:px-4 sm:py-2 sm:text-xs ${getStatusStyle(order.status)}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  {/* ORDER DATE */}
                  <div className="mt-4 flex items-center gap-2 text-xs text-gray-500 sm:text-sm">
                    <CalendarDays size={15} className="shrink-0" />

                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "Date not available"}
                  </div>

                  {/* PRODUCTS */}
                  <div className="mt-4 space-y-3 sm:mt-5">
                    {order.products?.map((item, index) => {
                      const product = item.product;

                      return (
                        <div
                          key={item._id || index}
                          className="flex min-w-0 items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-gray-800 sm:text-sm">
                              {product?.name || "Product unavailable"}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                              Quantity: {item.quantity}
                              {item.size ? ` | Size: ${item.size}` : ""}
                            </p>

                            {item.variantSku && (
                              <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                                SKU: {item.variantSku}
                              </p>
                            )}
                          </div>

                          <p className="shrink-0 text-xs font-medium text-gray-700 sm:text-sm">
                            {product?.price != null
                              ? formatPrice(product.price * item.quantity)
                              : ""}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* TOTAL */}
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-4 sm:mt-5">
                    <p className="text-xs font-semibold text-gray-600 sm:text-sm">
                      Total Amount
                    </p>

                    <p className="text-right text-sm font-bold text-[#421713] sm:text-lg">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>

                  {/* PAYMENT STATUS */}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-xs text-gray-500">Payment Status</p>

                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold sm:text-xs ${
                        order.paymentStatus === "Paid"
                          ? "bg-green-100 text-green-700"
                          : order.paymentStatus === "Failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {order.paymentStatus || "Pending"}
                    </span>
                  </div>

                  {/* VIEW RECEIPT */}
                  {order.paymentStatus === "Paid" && order.stripeSessionId && (
                    <button
                      onClick={() => openReceipt(order.stripeSessionId)}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#421713] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#5a241e] sm:text-sm"
                    >
                      <Receipt size={17} />
                      View / Download Receipt
                    </button>
                  )}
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
