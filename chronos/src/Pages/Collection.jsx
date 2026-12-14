import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { toast } from "react-toastify";

import CollectionHeader from "../Components/OurCollections/CollectionHeader";
import CollectionFilters from "../Components/OurCollections/CollectionFilters";
import CollectionSidebar from "../Components/OurCollections/CollectionSidebar";
import ProductGrid from "../Components/OurCollections/ProductGrid";

import { api } from "../Services/api";

// NORMALIZE VALUES
const normalize = (value) => {
  if (value && typeof value === "object") {
    value = value.name || value.categoryName || value.title || "";
  }

  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, "");
};

// CATEGORY MATCHING
const categoryMatches = (productCategory, selectedCategory) => {
  const productValue = normalize(productCategory);
  const selectedValue = normalize(selectedCategory);

  if (!productValue || !selectedValue) return false;

  const aliases = {
    watches: ["watch", "watches", "timepiece", "timepieces"],
    bags: ["bag", "bags", "handbag", "handbags"],
    travelbags: ["travelbag", "travelbags", "luggage"],
    fineart: ["fineart", "art", "artwork"],
    wintercollection: ["winter", "wintercollection"],
    burgundyroom: ["burgundy", "burgundyroom"],
  };

  const group = aliases[selectedValue];

  return group ? group.includes(productValue) : productValue === selectedValue;
};

// GENDER MATCHING
const genderMatches = (product, selectedGender) => {
  const value = normalize(
    product.gender || product.targetAudience || product.audience,
  );

  if (selectedGender === "Her") {
    return ["her", "women", "woman", "female"].includes(value);
  }

  if (selectedGender === "His") {
    return ["his", "men", "man", "male"].includes(value);
  }

  if (selectedGender === "Unisex") {
    return value === "unisex";
  }

  return true;
};

const Collection = () => {
  const [searchParams] = useSearchParams();

  const urlCategory = searchParams.get("category");
  const urlGender = searchParams.get("gender");

  // PRODUCTS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FILTER STATES
  const [category, setCategory] = useState(urlCategory || "All Collections");

  const [gender, setGender] = useState(urlGender || "All");

  const [collection, setCollection] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [maxPrice, setMaxPrice] = useState(35000);

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // PREVENT BACKGROUND SCROLLING
  useEffect(() => {
    document.body.style.overflow = showMobileFilters ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [showMobileFilters]);

  // SYNCHRONIZE URL FILTERS
  useEffect(() => {
    setCategory(urlCategory || "All Collections");
    setGender(urlGender || "All");
  }, [urlCategory, urlGender]);

  // FETCH PRODUCTS WITH REACT TOASTIFY
  useEffect(() => {
    let isMounted = true;
    let toastId = null;

    const fetchProducts = async () => {
      toastId = toast.loading("Loading products...");

      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products");

        const data = response.data;

        const productList = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : Array.isArray(data?.data)
              ? data.data
              : Array.isArray(data?.data?.products)
                ? data.data.products
                : [];

        if (!isMounted) return;

        setProducts(productList);

        // SUCCESS TOAST
        toast.update(toastId, {
          render: `${productList.length} products loaded successfully!`,
          type: "success",
          isLoading: false,
          autoClose: 2000,
          closeOnClick: true,
        });
      } catch (err) {
        console.error("Product fetching error:", err);

        if (!isMounted) return;

        const errorMessage =
          err.response?.data?.message || "Unable to load products.";

        setError(errorMessage);

        // ERROR TOAST
        toast.update(toastId, {
          render: errorMessage,
          type: "error",
          isLoading: false,
          autoClose: 3000,
          closeOnClick: true,
        });
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;

      // REMOVE UNFINISHED LOADING TOAST
      if (toastId !== null) {
        toast.dismiss(toastId);
      }
    };
  }, []);

  // CATEGORY CHANGES
  const handleCategoryChange = (value) => {
    setCategory(value);

    if (value === "All Collections") {
      setGender("All");
      setSearch("");
      setCollection("");
    }
  };

  // GENDER CHANGES
  const handleGenderChange = (value) => {
    setGender(value);
  };

  // RESET FILTERS
  const handleResetFilters = () => {
    setCollection("");
    setMaxPrice(35000);
  };

  // FILTER PRODUCTS
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // CATEGORY FILTER
    if (category && category !== "All Collections") {
      result = result.filter((product) =>
        categoryMatches(product.category, category),
      );
    }

    // GENDER FILTER
    if (gender && gender !== "All") {
      result = result.filter((product) => genderMatches(product, gender));
    }

    // NEW ARRIVALS
    if (collection === "New Arrivals") {
      result.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    }

    // FEATURED
    if (collection === "Featured") {
      result = result.filter(
        (product) =>
          product.isFeatured === true || product.isFeatured === "true",
      );
    }

    // BEST SELLERS
    if (collection === "Best Sellers") {
      result = result.filter(
        (product) =>
          Number(
            product.salesCount ?? product.soldCount ?? product.totalSales ?? 0,
          ) > 0,
      );

      result.sort(
        (a, b) =>
          Number(b.salesCount ?? b.soldCount ?? b.totalSales ?? 0) -
          Number(a.salesCount ?? a.soldCount ?? a.totalSales ?? 0),
      );
    }

    // PRICE FILTER
    result = result.filter((product) => Number(product.price || 0) <= maxPrice);

    // SEARCH FILTER
    if (search.trim()) {
      const searchValue = search.toLowerCase().trim();

      result = result.filter(
        (product) =>
          String(product.name || "")
            .toLowerCase()
            .includes(searchValue) ||
          String(product.brand || "")
            .toLowerCase()
            .includes(searchValue) ||
          normalize(product.category).includes(normalize(searchValue)) ||
          String(product.description || "")
            .toLowerCase()
            .includes(searchValue),
      );
    }

    // SORTING
    if (sort === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "name-asc") {
      result.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || "")),
      );
    } else if (sort === "name-desc") {
      result.sort((a, b) =>
        String(b.name || "").localeCompare(String(a.name || "")),
      );
    }

    return result;
  }, [products, category, gender, collection, maxPrice, search, sort]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white text-[#421713]">
      <CollectionHeader />

      <div className="grid w-full min-w-0 grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[25%_minmax(0,1fr)]">
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden w-full min-w-0 border-r border-gray-200 lg:block">
          <CollectionSidebar
            activeCollection={collection}
            onCollectionChange={setCollection}
            maxPrice={maxPrice}
            onMaxPriceChange={setMaxPrice}
          />
        </aside>

        {/* PRODUCTS SECTION */}
        <main className="w-full min-w-0">
          {/* MOBILE FILTER BUTTON */}
          <div className="flex justify-end border-b border-gray-200 px-4 py-4 sm:px-6 sm:py-5 lg:hidden">
            <button
              type="button"
              onClick={() => setShowMobileFilters(true)}
              className="flex items-center gap-2 rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-black transition hover:border-[#421713]"
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>
          </div>

          {/* COLLECTION FILTERS */}
          <CollectionFilters
            activeCategory={category}
            activeGender={gender}
            onCategoryChange={handleCategoryChange}
            onGenderChange={handleGenderChange}
            onSearch={setSearch}
            onSortChange={setSort}
          />

          {/* PRODUCT GRID */}
          <ProductGrid
            products={filteredProducts}
            loading={loading}
            error={error}
            activeGender={gender}
            activeCollection={collection}
          />
        </main>
      </div>

      {/* MOBILE FILTER DRAWER */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowMobileFilters(false)}
          />

          {/* DRAWER */}
          <div className="absolute right-0 top-0 flex h-full w-[88%] max-w-[400px] flex-col bg-white shadow-2xl">
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-5">
              <h2 className="text-lg font-semibold tracking-widest text-[#421713]">
                FILTERS
              </h2>

              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="rounded-full p-2 transition hover:bg-gray-100"
                aria-label="Close filters"
              >
                <X size={25} />
              </button>
            </div>

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto">
              <CollectionSidebar
                activeCollection={collection}
                onCollectionChange={setCollection}
                maxPrice={maxPrice}
                onMaxPriceChange={setMaxPrice}
              />
            </div>

            {/* FOOTER */}
            <div className="flex gap-3 border-t border-gray-200 bg-white p-4">
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex-1 rounded-md border border-[#421713] py-3 text-sm font-medium text-[#421713] transition hover:bg-gray-100"
              >
                Reset
              </button>

              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="flex-1 rounded-md bg-[#421713] py-3 text-sm font-medium text-white transition hover:bg-[#5a211a]"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Collection;
