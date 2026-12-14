import React, { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("chronosWishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("chronosWishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const isWishlisted = (productId) =>
    wishlist.some((item) => String(item._id || item.id) === String(productId));

  const addToWishlist = (product) => {
    if (!product) return;

    const productId = product._id || product.id;
    if (!productId || isWishlisted(productId)) return;

    setWishlist((previous) => [...previous, product]);
  };

  const removeFromWishlist = (productId) => {
    setWishlist((previous) =>
      previous.filter(
        (item) => String(item._id || item.id) !== String(productId),
      ),
    );
  };

  const toggleWishlist = (product) => {
    const productId = product?._id || product?.id;
    if (!productId) return false;

    if (isWishlisted(productId)) {
      removeFromWishlist(productId);
      return false;
    }

    addToWishlist(product);
    return true;
  };

  const clearWishlist = () => setWishlist([]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        isWishlisted,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
};
