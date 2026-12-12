import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCart } from "../../Context/CartContext";
import { useLanguage } from "../../Context/LanguageContext";
import { api } from "../../Services/api";

import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RefreshCcw,
  Award,
  Star,
  Minus,
  Plus,
  ArrowRight,
  Check,
} from "lucide-react";

// IMAGE URL
const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || "";
};

// NORMALIZE OPTIONS
const normalizeOptionName = (name) =>
  String(name || "")
    .trim()
    .toLowerCase();

const normalizeOptionValue = (value) =>
  String(value ?? "")
    .trim()
    .replace(/,+$/, "")
    .trim()
    .toLowerCase();

// STOCK
const getStockValue = (item) => {
  const value =
    item?.stock ??
    item?.quantity ??
    item?.availableStock ??
    item?.inventory?.stock ??
    0;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
};

// PRODUCT SIZES
const parseProductSizes = (size) => {
  if (!size) return [];

  if (Array.isArray(size)) {
    return size
      .map((item) => String(item).trim().replace(/,+$/, "").trim())
      .filter(Boolean);
  }

  if (typeof size === "string") {
    try {
      const parsed = JSON.parse(size);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item).trim().replace(/,+$/, "").trim())
          .filter(Boolean);
      }
    } catch {
      return size
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};

// CHECK WHETHER PRODUCT IS A WATCH
const isWatchCategory = (product) => {
  const categoryName =
    typeof product?.category === "object"
      ? product?.category?.name || product?.category?.categoryName || ""
      : product?.category || "";

  const categoryText = [
    categoryName,
    product?.categoryName,
    product?.subcategory,
    product?.subCategory,
    product?.collection,
    product?.type,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return /\b(watch|watches|wristwatch|wristwatches)\b/.test(categoryText);
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { t, isArabic } = useLanguage();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [selectedImage, setSelectedImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedOptions, setSelectedOptions] = useState({});

  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cartMessage, setCartMessage] = useState("");
  const [cartMessageType, setCartMessageType] = useState("");

  const productName = product?.name || product?.productName || t("product");

  // WATCH DETECTION
  const isWatchProduct = isWatchCategory(product);

  // CART MESSAGE
  const showCartMessage = (message, type = "error") => {
    setCartMessage(message);
    setCartMessageType(type);
  };

  // VARIANTS
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const hasVariants = variants.length > 0;

  const isColorOption = (name) =>
    ["color", "colour", "colors", "colours"].includes(
      normalizeOptionName(name),
    );

  const isSizeOption = (name) =>
    ["size", "sizes", "shoe size"].includes(normalizeOptionName(name));

  // BASE PRODUCT IMAGES
  const baseProductImages = useMemo(() => {
    if (!product) return [];

    const images = [
      ...(Array.isArray(product.images) ? product.images : []),
      product.image,
    ];

    return [...new Set(images.map(getImageUrl).filter(Boolean))];
  }, [product]);

  // VARIANT IMAGES
  const getVariantImages = (variant) => {
    if (!Array.isArray(variant?.images)) return [];

    return [...new Set(variant.images.map(getImageUrl).filter(Boolean))];
  };

  // GET OPTION VALUE
  const getVariantOptionValue = (variant, optionName) => {
    const option = (variant?.options || []).find(
      (item) =>
        normalizeOptionName(item.name) === normalizeOptionName(optionName),
    );

    return normalizeOptionValue(option?.value);
  };

  // OPTION GROUPS
  const optionGroups = useMemo(() => {
    const groups = {};

    variants.forEach((variant) => {
      (variant.options || []).forEach((option) => {
        const name = String(option.name || "").trim();

        const value = String(option.value || "")
          .trim()
          .replace(/,+$/, "")
          .trim();

        if (!name || !value) return;

        const key = normalizeOptionName(name);

        if (!groups[key]) {
          groups[key] = {
            name: isSizeOption(name) ? "Size" : name,
            values: [],
          };
        }

        const exists = groups[key].values.some(
          (existing) =>
            normalizeOptionValue(existing) === normalizeOptionValue(value),
        );

        if (!exists) {
          groups[key].values.push(value);
        }
      });
    });

    Object.values(groups).forEach((group) => {
      if (isSizeOption(group.name)) {
        group.values.sort((a, b) => {
          const numberA = Number(a);
          const numberB = Number(b);

          if (Number.isFinite(numberA) && Number.isFinite(numberB)) {
            return numberA - numberB;
          }

          return a.localeCompare(b);
        });
      }
    });

    return Object.values(groups);
  }, [variants]);

  // HIDE ONLY COLOR AND SIZE OPTIONS FOR WATCHES
  const visibleOptionGroups = useMemo(() => {
    if (!isWatchProduct) return optionGroups;

    return optionGroups.filter(
      (group) => !isColorOption(group.name) && !isSizeOption(group.name),
    );
  }, [optionGroups, isWatchProduct]);

  // SELECTED VARIANT
  const selectedVariant = useMemo(() => {
    if (!hasVariants) return null;

    // WATCHES: automatically use an available variant.
    // Color and Size are hidden, so they must not be required.
    if (isWatchProduct) {
      const matchingVariant = variants.find((variant) => {
        if (getStockValue(variant) <= 0) return false;

        return visibleOptionGroups.every((group) => {
          const selectedValue =
            selectedOptions[normalizeOptionName(group.name)];

          if (!selectedValue) return true;

          return (
            getVariantOptionValue(variant, group.name) ===
            normalizeOptionValue(selectedValue)
          );
        });
      });

      return (
        matchingVariant ||
        variants.find((variant) => getStockValue(variant) > 0) ||
        null
      );
    }

    if (optionGroups.length === 0) {
      return (
        variants.find((variant) => variant.sku === selectedOptions.__sku) ||
        variants.find((variant) => getStockValue(variant) > 0) ||
        variants[0] ||
        null
      );
    }

    const allSelected = optionGroups.every((group) => {
      const value = selectedOptions[normalizeOptionName(group.name)];
      return value !== undefined && value !== "";
    });

    if (!allSelected) return null;

    return (
      variants.find((variant) =>
        optionGroups.every((group) => {
          const selectedValue =
            selectedOptions[normalizeOptionName(group.name)];

          return (
            getVariantOptionValue(variant, group.name) ===
            normalizeOptionValue(selectedValue)
          );
        }),
      ) || null
    );
  }, [
    variants,
    hasVariants,
    optionGroups,
    visibleOptionGroups,
    selectedOptions,
    isWatchProduct,
  ]);

  // STOCK
  const stock = hasVariants
    ? selectedVariant
      ? getStockValue(selectedVariant)
      : 0
    : getStockValue(product);

  const availableSizes = parseProductSizes(product?.size);
  const requiresSize = !hasVariants && availableSizes.length > 0;

  // SELECTED COLOR
  const selectedColorGroup = optionGroups.find((group) =>
    isColorOption(group.name),
  );

  const selectedColorValue = selectedColorGroup
    ? selectedOptions[normalizeOptionName(selectedColorGroup.name)] || ""
    : "";

  // GET ONE IMAGE FOR A PARTICULAR COLOR
  const getColorImage = (colorValue, groupName) => {
    if (!colorValue) return "";

    const matchingVariants = variants.filter(
      (variant) =>
        getVariantOptionValue(variant, groupName) ===
        normalizeOptionValue(colorValue),
    );

    for (const variant of matchingVariants) {
      const images = getVariantImages(variant);
      if (images.length > 0) return images[0];
    }

    return "";
  };

  // IMAGE OF SELECTED COLOR
  const selectedColorImage =
    selectedColorGroup && selectedColorValue
      ? getColorImage(selectedColorValue, selectedColorGroup.name)
      : "";

  // FILTER GALLERY BY SELECTED COLOR
  const productImages = (() => {
    // Watches show all variant images because color selection is hidden.
    if (!isWatchProduct && selectedColorGroup && selectedColorValue) {
      const selectedColorVariants = variants.filter(
        (variant) =>
          getVariantOptionValue(variant, selectedColorGroup.name) ===
          normalizeOptionValue(selectedColorValue),
      );

      const selectedColorImages = selectedColorVariants.flatMap((variant) =>
        getVariantImages(variant),
      );

      if (selectedColorImages.length > 0) {
        return [...new Set(selectedColorImages)];
      }
    }

    const allVariantImages = variants.flatMap((variant) =>
      getVariantImages(variant),
    );

    return allVariantImages.length > 0
      ? [...new Set(allVariantImages)]
      : baseProductImages;
  })();

  // MAIN IMAGE
  const activeMainImage = selectedImage || productImages[0] || "";

  // AED PRICE FORMAT
  const formatPrice = (price) => {
    if (price === undefined || price === null || price === "") {
      return t("priceUnavailable");
    }

    if (typeof price === "string" && /[₹$€£]/.test(price)) {
      return price;
    }

    return `AED ${Number(price).toLocaleString("en-AE")}`;
  };

  // FETCH PRODUCT
  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);

        setQuantity(1);
        setSelectedSize("");
        setSelectedOptions({});
        setSelectedImage("");
        setCartMessage("");
        setCartMessageType("");
        setRelatedProducts([]);

        const response = await api.get(`/products/${id}`);
        const data = response.data;

        const fetchedProduct =
          data.product || data.data?.product || data.data || data;

        if (!fetchedProduct?._id) {
          throw new Error("Product not found");
        }

        if (cancelled) return;

        setProduct(fetchedProduct);

        const fetchedVariants = Array.isArray(fetchedProduct.variants)
          ? fetchedProduct.variants
          : [];

        const firstVariant =
          fetchedVariants.find((variant) => getStockValue(variant) > 0) ||
          fetchedVariants[0];

        // INITIAL OPTIONS
        if (firstVariant) {
          const initialOptions = {};

          (firstVariant.options || []).forEach((option) => {
            const key = normalizeOptionName(option.name);

            if (initialOptions[key] === undefined) {
              initialOptions[key] = String(option.value ?? "")
                .trim()
                .replace(/,+$/, "")
                .trim();
            }
          });

          if (!(firstVariant.options || []).length) {
            initialOptions.__sku = firstVariant.sku;
          }

          setSelectedOptions(initialOptions);
        }

        // INITIAL IMAGE
        const mainImages = [
          ...(Array.isArray(fetchedProduct.images)
            ? fetchedProduct.images
            : []),
          fetchedProduct.image,
        ]
          .map(getImageUrl)
          .filter(Boolean);

        const firstVariantImages = Array.isArray(firstVariant?.images)
          ? firstVariant.images.map(getImageUrl).filter(Boolean)
          : [];

        setSelectedImage(firstVariantImages[0] || mainImages[0] || "");

        // RELATED PRODUCTS
        try {
          const productsResponse = await api.get("/products");
          const productsData = productsResponse.data;

          const allProducts = Array.isArray(productsData)
            ? productsData
            : productsData.products ||
              productsData.data?.products ||
              productsData.data ||
              [];

          const related = allProducts
            .filter(
              (item) =>
                item._id !== fetchedProduct._id && item.isActive !== false,
            )
            .slice(0, 3);

          if (!cancelled) {
            setRelatedProducts(related);
          }
        } catch (relatedError) {
          console.error("Related products error:", relatedError);
        }
      } catch (err) {
        console.error("Product fetching error:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message || err.message || t("productNotFound"),
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (id) fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // OPTION SELECTION
  const handleOptionChange = (groupName, value) => {
    const changedKey = normalizeOptionName(groupName);
    const normalizedValue = normalizeOptionValue(value);

    const matchingVariants = variants.filter(
      (variant) =>
        getVariantOptionValue(variant, groupName) === normalizedValue &&
        getStockValue(variant) > 0,
    );

    if (!matchingVariants.length) return;

    const compatibleVariants = matchingVariants.filter((variant) =>
      optionGroups.every((group) => {
        const key = normalizeOptionName(group.name);

        if (key === changedKey) return true;

        const currentValue = selectedOptions[key];

        if (!currentValue) return true;

        return (
          getVariantOptionValue(variant, group.name) ===
          normalizeOptionValue(currentValue)
        );
      }),
    );

    const candidates =
      compatibleVariants.length > 0 ? compatibleVariants : matchingVariants;

    const nextVariant = candidates[0];

    if (!nextVariant) return;

    const nextOptions = {};

    (nextVariant.options || []).forEach((option) => {
      const key = normalizeOptionName(option.name);

      if (nextOptions[key] === undefined) {
        nextOptions[key] = String(option.value ?? "")
          .trim()
          .replace(/,+$/, "")
          .trim();
      }
    });

    if (!(nextVariant.options || []).length) {
      nextOptions.__sku = nextVariant.sku;
    }

    setSelectedOptions(nextOptions);
    setQuantity(1);
    setCartMessage("");
    setCartMessageType("");

    // COLOR CHANGE
    if (isColorOption(groupName)) {
      const colorImage = getColorImage(value, groupName);

      if (colorImage) {
        setSelectedImage(colorImage);
        return;
      }
    }

    // OTHER OPTION CHANGE
    const nextVariantImages = getVariantImages(nextVariant);
    const nextImage = nextVariantImages[0] || baseProductImages[0] || "";

    if (nextImage) setSelectedImage(nextImage);
  };

  // KEEP SELECTED IMAGE INSIDE CURRENT GALLERY
  useEffect(() => {
    if (productImages.length === 0) {
      if (selectedImage) setSelectedImage("");
      return;
    }

    if (!productImages.includes(selectedImage)) {
      setSelectedImage(productImages[0]);
    }
  }, [productImages, selectedImage]);

  // OPTION AVAILABILITY
  const isOptionAvailable = (group, value) => {
    return variants.some((variant) => {
      const matchesValue =
        getVariantOptionValue(variant, group.name) ===
        normalizeOptionValue(value);

      if (!matchesValue || getStockValue(variant) <= 0) {
        return false;
      }

      return optionGroups.every((otherGroup) => {
        const currentKey = normalizeOptionName(group.name);
        const otherKey = normalizeOptionName(otherGroup.name);

        if (currentKey === otherKey) return true;

        if (isColorOption(group.name) && isSizeOption(otherGroup.name)) {
          return true;
        }

        const currentValue = selectedOptions[otherKey];

        if (!currentValue) return true;

        return (
          getVariantOptionValue(variant, otherGroup.name) ===
          normalizeOptionValue(currentValue)
        );
      });
    });
  };

  // VALIDATE SELECTION
  const validateSelection = () => {
    if (!product) return false;

    if (hasVariants && !selectedVariant) {
      showCartMessage(t("pleaseSelectOptions"));
      return false;
    }

    if (stock <= 0) {
      showCartMessage(t("selectionOutOfStock"));
      return false;
    }

    // Watches do not require size selection.
    if (!isWatchProduct && requiresSize && !selectedSize) {
      showCartMessage(t("pleaseSelectSize"));
      return false;
    }

    if (quantity > stock) {
      showCartMessage(
        `${t("onlyPiecesAvailable")} ${stock} ${t("piecesAvailable")}`,
      );
      return false;
    }

    return true;
  };

  // CART PRODUCT
  const getCartProduct = () => {
    const selectedSizeGroup = optionGroups.find((group) =>
      isSizeOption(group.name),
    );

    const variantSize = selectedSizeGroup
      ? selectedOptions[normalizeOptionName(selectedSizeGroup.name)] || ""
      : "";

    return {
      ...product,
      name: productName,
      image: activeMainImage,
      images: productImages,
      price: Number(product.price),

      // Watches do not need a size in the cart.
      size: isWatchProduct ? "" : hasVariants ? variantSize : selectedSize,

      selectedVariant: selectedVariant
        ? {
            sku: selectedVariant.sku,
            stock: getStockValue(selectedVariant),
            options: selectedVariant.options || [],
            images: selectedVariant.images || [],
          }
        : null,

      sku: selectedVariant?.sku || "",
      variantOptions: selectedVariant?.options || [],
    };
  };

  // ADD TO CART
  const handleAddToCart = () => {
    if (!validateSelection()) return;

    const added = addToCart(getCartProduct(), quantity);

    if (added === false) {
      showCartMessage(t("alreadyInCart"));
      return;
    }

    showCartMessage(t("productAddedToCart"), "success");
  };

  // BUY NOW
  const handleBuyNow = () => {
    if (!validateSelection()) return;

    const added = addToCart(getCartProduct(), quantity);

    if (added === false) {
      showCartMessage(t("alreadyInCart"));
      return;
    }

    // Start a fresh checkout at Shipping Information.
    sessionStorage.setItem("checkoutStep", "1");
    sessionStorage.removeItem("checkoutShipping");

    navigate("/checkout");
  };

  // SERVICES
  const services = [
    {
      icon: ShieldCheck,
      title: t("authenticity"),
      description: t("authenticityDescription"),
    },
    {
      icon: Truck,
      title: t("whiteGlove"),
      description: t("whiteGloveDescription"),
    },
    {
      icon: RefreshCcw,
      title: t("returns"),
      description: t("returnsDescription"),
    },
    {
      icon: Award,
      title: t("warranty"),
      description: t("warrantyDescription"),
    },
  ];

  // LOADING
  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <p className="text-sm text-gray-500">{t("loadingProductDetails")}</p>
      </div>
    );
  }

  // ERROR
  if (error || !product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="text-sm text-gray-500">{error || t("productNotFound")}</p>

        <Link
          to="/Collection"
          className="bg-[#421713] text-white px-6 py-3 text-xs sm:text-sm hover:bg-[#f2c035] hover:text-black transition"
        >
          {t("backToCollection")}
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white text-[#421713] min-h-screen w-full" dir="ltr">
      {/* BREADCRUMB */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 pt-5 sm:pt-7">
        <div className="flex flex-wrap items-center gap-y-1 text-[10px] sm:text-xs md:text-sm text-gray-500">
          <Link to="/" className="hover:text-[#c49a25]">
            {t("home")}
          </Link>

          <span className="mx-2">›</span>

          <Link to="/Collection" className="hover:text-[#c49a25]">
            {t("collections")}
          </Link>

          <span className="mx-2">›</span>

          <span>
            {typeof product.category === "object"
              ? product.category?.name || t("products")
              : product.category || t("products")}
          </span>

          <span className="mx-2">›</span>

          <span className="text-[#421713] truncate max-w-[140px] sm:max-w-none">
            {productName}
          </span>
        </div>
      </div>

      {/* PRODUCT DETAILS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 py-6 sm:py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-9 lg:gap-12">
          {/* IMAGE GALLERY */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 min-w-0">
            {/* THUMBNAILS */}
            <div className="flex sm:flex-col gap-2 sm:gap-3 w-full sm:w-[68px] md:w-[76px] shrink-0 overflow-x-auto sm:overflow-y-auto sm:overflow-x-hidden sm:max-h-[600px] pb-1 sm:pb-0 sm:pr-1">
              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className={`w-[58px] h-[58px] sm:w-full sm:h-auto sm:aspect-square shrink-0 border p-1 transition ${
                    activeMainImage === image
                      ? "border-[#421713] border-2"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                  aria-label={`${t("viewProductImage")} ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${productName} ${index + 1}`}
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}

              {productImages.length === 0 && (
                <p className="text-xs text-gray-400">
                  {t("noImagesAvailable")}
                </p>
              )}
            </div>

            {/* MAIN IMAGE */}
            <div className="relative flex-1 min-w-0 border border-gray-100 aspect-square bg-white">
              {activeMainImage ? (
                <img
                  key={activeMainImage}
                  src={activeMainImage}
                  alt={productName}
                  className="w-full h-full object-contain p-3 sm:p-5 md:p-7"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
                  {t("noProductImage")}
                </div>
              )}

              {/* WISHLIST */}
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 bg-white/80 hover:bg-white transition"
                aria-label={t("addToWishlist")}
                type="button"
              >
                <Heart
                  size={20}
                  strokeWidth={1}
                  className={
                    isFavorite ? "fill-red-500 text-red-500" : "text-[#421713]"
                  }
                />
              </button>
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="flex flex-col justify-center min-w-0">
            {/* STOCK STATUS */}
            <div>
              <span
                className={`inline-block text-white text-[10px] sm:text-xs px-3 py-2 ${
                  stock > 0 ? "bg-green-700" : "bg-red-600"
                }`}
              >
                {stock > 0 ? t("inStock") : t("outOfStockStatus")}
              </span>
            </div>

            {/* BRAND */}
            <p className="text-[10px] sm:text-xs md:text-sm tracking-[2px] text-gray-400 mt-4 sm:mt-5 uppercase">
              {product.brand || t("chronosCollection")}
            </p>

            {/* PRODUCT NAME */}
            <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold tracking-wide mt-2 sm:mt-3 uppercase leading-tight break-words">
              {productName}
            </h1>

            {/* RATING */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 sm:mt-4">
              <div className="flex text-[#a18a55]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={15}
                    fill={
                      star <= Math.round(product.rating || 0)
                        ? "#a18a55"
                        : "none"
                    }
                    strokeWidth={1}
                  />
                ))}
              </div>

              <span className="text-[10px] sm:text-xs md:text-sm text-gray-500">
                {product.rating || 0} ({product.totalReviews || 0}{" "}
                {t("reviews")})
              </span>
            </div>

            {/* PRICE */}
            <div className="mt-4 sm:mt-5">
              <span className="text-xl sm:text-2xl font-medium">
                {formatPrice(product.price)}
              </span>
            </div>

            {/* DESCRIPTION */}
            <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-3 sm:mt-4 leading-6 sm:leading-7">
              {product.description || t("defaultProductDescription")}
            </p>

            {/* VARIANT OPTIONS */}
            {visibleOptionGroups.length > 0 && (
              <div className="mt-5 sm:mt-6 space-y-5 sm:space-y-6">
                {visibleOptionGroups.map((group) => {
                  const selectedValue =
                    selectedOptions[normalizeOptionName(group.name)];

                  const colorOption = isColorOption(group.name);

                  return (
                    <div key={normalizeOptionName(group.name)}>
                      <div className="mb-3">
                        <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase">
                          {t("select")}{" "}
                          {isSizeOption(group.name)
                            ? t("size")
                            : isColorOption(group.name)
                              ? t("color")
                              : group.name}
                        </p>
                      </div>

                      {/* COLOR OPTIONS */}
                      {colorOption ? (
                        <div className="flex flex-wrap gap-2 sm:gap-3">
                          {group.values.map((value) => {
                            const colorImage = getColorImage(value, group.name);

                            const isSelected =
                              normalizeOptionValue(selectedValue) ===
                              normalizeOptionValue(value);

                            const available = isOptionAvailable(group, value);

                            return (
                              <button
                                key={value}
                                type="button"
                                disabled={!available}
                                onClick={() =>
                                  handleOptionChange(group.name, value)
                                }
                                className={`flex items-center gap-2 border p-2 pr-3 sm:pr-4 transition ${
                                  isSelected
                                    ? "border-[#421713] text-[#421713]"
                                    : "border-gray-300 text-gray-500 hover:border-[#421713]"
                                } disabled:opacity-40 disabled:cursor-not-allowed`}
                              >
                                {colorImage && (
                                  <img
                                    src={colorImage}
                                    alt={value}
                                    className="w-8 h-8 sm:w-10 sm:h-10 object-cover"
                                  />
                                )}

                                <span className="text-[10px] sm:text-xs md:text-sm">
                                  {value}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        /* SIZE AND OTHER OPTIONS */
                        <div className="flex flex-wrap gap-2">
                          {group.values.map((value) => {
                            const isSelected =
                              normalizeOptionValue(selectedValue) ===
                              normalizeOptionValue(value);

                            const available = isOptionAvailable(group, value);

                            return (
                              <button
                                key={value}
                                type="button"
                                disabled={!available}
                                onClick={() =>
                                  handleOptionChange(group.name, value)
                                }
                                className={`min-w-[42px] sm:min-w-[45px] h-10 sm:h-[42px] px-3 sm:px-4 border text-xs sm:text-sm transition ${
                                  isSelected
                                    ? "bg-[#421713] text-white border-[#421713]"
                                    : "border-gray-300 text-[#421713] hover:border-[#421713]"
                                } disabled:opacity-30 disabled:cursor-not-allowed`}
                              >
                                {value}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* NORMAL SIZE OPTIONS */}
            {!isWatchProduct && !hasVariants && requiresSize && (
              <div className="mt-5 sm:mt-6">
                <p className="text-xs sm:text-sm font-semibold tracking-widest mb-3">
                  {t("selectSize")}
                </p>

                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setCartMessage("");
                        setCartMessageType("");
                      }}
                      className={`min-w-[42px] sm:min-w-[45px] h-10 sm:h-[42px] px-3 sm:px-4 border text-xs sm:text-sm transition ${
                        selectedSize === size
                          ? "bg-[#421713] text-white border-[#421713]"
                          : "border-gray-300 text-[#421713] hover:border-[#421713]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUANTITY AND PURCHASE BUTTONS */}
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] sm:flex items-center gap-2 sm:gap-3 mt-6">
              {/* QUANTITY */}
              <div className="flex items-center border border-gray-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  className="px-2.5 sm:px-3 py-3 disabled:opacity-30 hover:bg-gray-100 transition"
                  aria-label={t("decreaseQuantity")}
                >
                  <Minus size={14} />
                </button>

                <span className="text-xs sm:text-sm px-2 min-w-[30px] text-center">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.min(stock, prev + 1))
                  }
                  disabled={quantity >= stock}
                  className="px-2.5 sm:px-3 py-3 disabled:opacity-30 hover:bg-gray-100 transition"
                  aria-label={t("increaseQuantity")}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* BUY NOW */}
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={stock <= 0}
                className="min-w-0 bg-[#f2c035] text-black py-3 px-2 sm:px-5 text-[10px] sm:text-xs md:text-sm font-semibold tracking-wide hover:bg-[#421713] hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t("buyNow")}
              </button>

              {/* ADD TO CART */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={stock <= 0}
                className="border border-gray-200 p-3 hover:bg-[#f2c035] transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                aria-label={t("addToCart")}
                title={t("addToCart")}
              >
                <ShoppingBag size={17} />
              </button>
            </div>

            {/* CART MESSAGE */}
            {cartMessage && (
              <div
                className={`flex flex-wrap items-center justify-between gap-2 mt-4 border px-3 sm:px-4 py-3 ${
                  cartMessageType === "success"
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <div
                  className={`flex items-center gap-2 ${
                    cartMessageType === "success"
                      ? "text-green-700"
                      : "text-red-700"
                  }`}
                >
                  <Check size={15} className="shrink-0" />

                  <p className="text-[10px] sm:text-xs md:text-sm">
                    {cartMessage}
                  </p>
                </div>

                {cartMessageType === "success" && (
                  <Link
                    to="/cart"
                    className="text-[10px] sm:text-xs font-semibold underline text-green-800"
                  >
                    {t("viewCart")}
                  </Link>
                )}
              </div>
            )}

            {/* PRODUCT BENEFITS */}
            <div className="grid grid-cols-3 border-t border-gray-200 mt-6 sm:mt-7 pt-5 gap-2">
              <div className="flex flex-col items-center text-center gap-2">
                <ShieldCheck size={18} />

                <p className="text-[8px] sm:text-[10px] tracking-wide text-gray-500 leading-4">
                  {t("authenticityGuaranteed")}
                </p>
              </div>

              <div className="flex flex-col items-center text-center gap-2">
                <Truck size={18} />

                <p className="text-[8px] sm:text-[10px] tracking-wide text-gray-500 leading-4">
                  {t("freeShipping")}
                </p>
              </div>

              <div className="flex flex-col items-center text-center gap-2">
                <RefreshCcw size={18} />

                <p className="text-[8px] sm:text-[10px] tracking-wide text-gray-500 leading-4">
                  {t("thirtyDayReturns")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 mt-8 sm:mt-12 mb-12 sm:mb-16">
        <div className="flex items-center justify-between gap-3 mb-5 sm:mb-7">
          <h2 className="text-lg sm:text-xl md:text-2xl font-serif">
            {t("youMayAlsoLike")}
          </h2>

          <Link
            to="/Collection"
            className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs md:text-sm hover:text-[#c49a25] whitespace-nowrap"
          >
            {t("viewAll")}
            <ArrowRight size={15} className={isArabic ? "rotate-180" : ""} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
          {relatedProducts.map((item) => {
            const itemName = item.name || item.productName;

            const itemImages = [
              ...(Array.isArray(item.images) ? item.images : []),
              item.image,
            ];

            const itemImage = itemImages.map(getImageUrl).find(Boolean);

            return (
              <Link
                to={`/product/${item._id}`}
                key={item._id}
                className="group min-w-0"
              >
                <div className="relative aspect-square border border-gray-100 overflow-hidden bg-white">
                  {itemImage ? (
                    <img
                      src={itemImage}
                      alt={itemName}
                      loading="lazy"
                      className="w-full h-full object-contain p-3 sm:p-5 group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                      {t("noImage")}
                    </div>
                  )}

                  <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-[#421713] text-white text-[8px] sm:text-[10px] px-2 py-1">
                    CHRONOS
                  </span>
                </div>

                <div className="text-center pt-3 sm:pt-4">
                  <h3 className="text-[10px] sm:text-xs md:text-sm font-medium uppercase line-clamp-2">
                    {itemName}
                  </h3>

                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 mt-2">
                    {formatPrice(item.price)}
                  </p>
                </div>
              </Link>
            );
          })}

          {relatedProducts.length === 0 && (
            <p className="col-span-full text-center text-xs sm:text-sm text-gray-400 py-8">
              {t("noRelatedProducts")}
            </p>
          )}
        </div>
      </section>

      {/* SHIPPING BENEFITS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 pb-10 sm:pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <div
                key={index}
                className="flex flex-col items-center text-center gap-2 sm:gap-3"
              >
                <Icon size={19} strokeWidth={1.5} />

                <h3 className="text-[9px] sm:text-xs md:text-sm font-semibold tracking-wide">
                  {service.title}
                </h3>

                <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 leading-5">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;
