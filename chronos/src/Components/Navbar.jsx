import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Globe,
  Search,
  ShoppingCart,
  User,
  X,
  Menu,
  Heart,
} from "lucide-react";

import CartDrawer from "./CartDrawer";

import { useCart } from "../Context/CartContext";
import { useWishlist } from "../Context/WishlistContext";
import { useLanguage } from "../Context/LanguageContext";
import { api } from "../Services/api";

// ========================================
// PRODUCT IMAGE HELPER
// ========================================

const getProductImage = (product) => {
  const image = product.image || product.images?.[0];

  if (typeof image === "string") return image;

  return image?.url || image?.secure_url || "";
};

// ========================================
// NAVBAR
// ========================================

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage = location.pathname === "/";

  // CONTEXTS
  const { cart } = useCart();

  const { wishlist = [], wishlistCount: contextWishlistCount } = useWishlist();

  const { language, setLanguage, isArabic, t } = useLanguage();

  // STATES
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // COUNTS
  const cartCount = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0,
  );

  const wishlistCount = contextWishlistCount ?? wishlist.length;

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  // ========================================
  // ABOUT / CONTACT NAVIGATION
  // ========================================

  const handleSectionNavigation = (sectionId) => {
    setMobileMenuOpen(false);

    if (location.pathname === "/") {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      navigate("/", {
        state: { scrollTo: sectionId },
      });
    }
  };

  // ========================================
  // SCROLL AFTER NAVIGATION
  // ========================================

  useEffect(() => {
    if (location.pathname === "/" && location.state?.scrollTo) {
      const sectionId = location.state.scrollTo;

      const timer = setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        navigate("/", {
          replace: true,
          state: null,
        });
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.state, navigate]);

  // ========================================
  // CLOSE MOBILE MENU
  // ========================================

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // ========================================
  // FETCH PRODUCTS FOR SEARCH
  // ========================================

  useEffect(() => {
    if (!searchOpen) return;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products");
        const data = response.data;

        const productList = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : Array.isArray(data.data)
              ? data.data
              : Array.isArray(data.data?.products)
                ? data.data.products
                : [];

        setProducts(productList);
      } catch (err) {
        console.error("Product search error:", err);
        setError(t("error"));
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchOpen, language]);

  // ========================================
  // FILTER PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    if (!search) return [];

    return products.filter((product) => {
      const category =
        typeof product.category === "object"
          ? product.category?.name
          : product.category;

      return (
        product.name?.toLowerCase().includes(search) ||
        product.brand?.toLowerCase().includes(search) ||
        category?.toLowerCase().includes(search)
      );
    });
  }, [products, searchText]);

  // ========================================
  // NAVIGATION LINKS
  // ========================================

  const NavigationLinks = () => (
    <>
      <Link
        to="/Collection"
        onClick={() => setMobileMenuOpen(false)}
        className="text-sm transition hover:text-[#D9B96E]"
      >
        {t("collections")}
      </Link>

      <button
        type="button"
        onClick={() => handleSectionNavigation("about")}
        className="text-left text-sm transition hover:text-[#D9B96E]"
      >
        {t("about")}
      </button>

      <button
        type="button"
        onClick={() => handleSectionNavigation("contact")}
        className="text-left text-sm transition hover:text-[#D9B96E]"
      >
        {t("contact")}
      </button>

      <Link
        to="/faq"
        onClick={() => setMobileMenuOpen(false)}
        className="text-sm transition hover:text-[#D9B96E]"
      >
        {t("faq")}
      </Link>
    </>
  );

  // ========================================
  // RENDER
  // ========================================

  return (
    <>
      <nav
        dir={isArabic ? "rtl" : "ltr"}
        className={`z-50 w-full text-[#FFEDD0] ${
          isHomePage
            ? "absolute top-0 left-0 bg-transparent"
            : "relative bg-[#3D1613] shadow-sm"
        }`}
      >
        {/* NAVBAR CONTENT */}

        <div className="relative flex min-h-[70px] w-full items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:min-h-[85px] lg:px-10 lg:py-5">
          {/* LEFT SIDE */}

          <div className="flex items-center gap-5 lg:gap-7">
            {/* MOBILE MENU */}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setSearchOpen(false);
              }}
              className="flex items-center justify-center lg:hidden"
              aria-label={t("menu")}
            >
              {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            {/* DESKTOP NAVIGATION */}

            <div className="hidden items-center gap-5 lg:flex xl:gap-7">
              <NavigationLinks />
            </div>
          </div>

          {/* CENTER LOGO */}

          <Link to="/" dir="ltr" className="absolute left-1/2 -translate-x-1/2">
            <h1 className="whitespace-nowrap text-lg font-normal tracking-[0.2em] sm:text-xl lg:text-2xl lg:tracking-widest">
              CHRONOS
            </h1>
          </Link>

          {/* RIGHT SIDE ICONS */}

          <div className="flex items-center gap-3 sm:gap-4 lg:gap-5" dir="ltr">
            {/* LANGUAGE SELECTOR */}

            <div className="hidden items-center gap-2 sm:flex">
              <Globe size={17} />

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label={t("language")}
                className="max-w-[95px] cursor-pointer bg-transparent text-sm outline-none"
              >
                <option value="English" className="bg-[#3D1613] text-white">
                  English
                </option>

                <option value="Arabic" className="bg-[#3D1613] text-white">
                  العربية
                </option>
              </select>
            </div>

            {/* SEARCH */}

            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                setSearchText("");
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center"
              aria-label={t("search")}
            >
              {searchOpen ? <X size={19} /> : <Search size={19} />}
            </button>

            {/* WISHLIST */}

            <Link
              to="/wishlist"
              onClick={() => {
                setSearchOpen(false);
                setMobileMenuOpen(false);
              }}
              className="relative flex items-center justify-center transition hover:text-[#D9B96E]"
              aria-label="Wishlist"
              title="My Wishlist"
            >
              <Heart size={20} />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFC400] px-1 text-[9px] font-semibold text-black">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* CART */}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex items-center justify-center"
              aria-label={t("cart")}
            >
              <ShoppingCart size={19} />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFC400] text-[9px] text-black">
                  {cartCount}
                </span>
              )}
            </button>

            {/* USER PROFILE */}

            <Link
              to={isLoggedIn ? "/profile" : "/login"}
              className="flex items-center justify-center"
              aria-label={t("profile")}
            >
              <User size={19} />
            </Link>
          </div>
        </div>

        {/* MOBILE MENU */}

        {mobileMenuOpen && (
          <div
            dir={isArabic ? "rtl" : "ltr"}
            className="absolute left-0 top-full z-[60] w-full border-t border-[#FFEDD0]/20 bg-[#3D1613] px-6 py-6 shadow-xl lg:hidden"
          >
            <div className="flex flex-col gap-6">
              <NavigationLinks />

              {/* MOBILE WISHLIST */}

              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 text-sm transition hover:text-[#D9B96E]"
              >
                <Heart size={19} />
                <span>My Wishlist ({wishlistCount})</span>
              </Link>

              {/* MOBILE LANGUAGE */}

              <div className="flex items-center justify-between border-t border-[#FFEDD0]/20 pt-5">
                <div className="flex items-center gap-2">
                  <Globe size={17} />
                  <span className="text-sm">{t("language")}</span>
                </div>

                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  aria-label={t("language")}
                  className="max-w-[110px] bg-[#3D1613] text-sm text-[#FFEDD0] outline-none"
                >
                  <option value="English">English</option>
                  <option value="Arabic">العربية</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* SEARCH BOX */}

        {searchOpen && (
          <div
            dir={isArabic ? "rtl" : "ltr"}
            className="absolute left-0 top-full z-[70] w-full px-3 sm:left-auto sm:right-4 sm:w-[380px] sm:px-0 lg:right-8"
          >
            <div
              className={`rounded-b-lg border p-4 shadow-xl ${
                isHomePage
                  ? "border-[#FFEDD0]/30 bg-black/95"
                  : "border-[#FFEDD0]/20 bg-[#3D1613]"
              }`}
            >
              <input
                type="text"
                placeholder={t("searchPlaceholder")}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                autoFocus
                className={`w-full border-b border-[#FFEDD0] bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-white/60 ${
                  isArabic ? "text-right" : "text-left"
                }`}
              />

              <div className="mt-3 max-h-[60vh] overflow-y-auto">
                {!searchText.trim() && (
                  <p className="text-sm text-white/60">{t("searchMessage")}</p>
                )}

                {loading && (
                  <p className="py-3 text-sm text-white/70">{t("loading")}</p>
                )}

                {error && <p className="py-3 text-sm text-red-400">{error}</p>}

                {!loading &&
                  !error &&
                  searchText.trim() &&
                  filteredProducts.length === 0 && (
                    <p className="py-3 text-sm text-white/70">
                      {t("noProducts")}
                    </p>
                  )}

                {!loading &&
                  filteredProducts.map((product) => {
                    const productImage = getProductImage(product);

                    return (
                      <Link
                        key={product._id || product.id}
                        to={`/product/${product._id || product.id}`}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchText("");
                        }}
                        className="flex items-center gap-3 border-b border-white/10 p-3 transition hover:bg-white/10"
                      >
                        <img
                          src={productImage}
                          alt={product.name}
                          className="h-14 w-14 shrink-0 rounded object-cover"
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm text-[#FFEDD0]">
                            {product.name}
                          </p>

                          <p className="mt-1 truncate text-xs text-white/60">
                            {product.brand}
                          </p>

                          <p className="mt-1 text-sm text-[#FFC400]">
                            AED {product.price}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* CART DRAWER */}

      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  );
};

export default Navbar;
