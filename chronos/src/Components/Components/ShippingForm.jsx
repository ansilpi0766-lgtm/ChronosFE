import React, { useState } from "react";
import { Truck } from "lucide-react";
import { Country } from "country-state-city";
import { useLanguage } from "../../Context/LanguageContext";

// Get all countries and sort alphabetically
const countries = Country.getAllCountries().sort((a, b) =>
  a.name.localeCompare(b.name),
);

// COUNTRY-BASED PHONE VALIDATION
const isValidPhone = (phone, country) => {
  const digits = String(phone || "").replace(/\D/g, "");

  // INDIA
  if (country === "India") {
    return /^[6-9]\d{9}$/.test(digits) || /^91[6-9]\d{9}$/.test(digits);
  }

  // UAE
  if (country === "United Arab Emirates") {
    return (
      /^05[024568]\d{7}$/.test(digits) || /^9715[024568]\d{7}$/.test(digits)
    );
  }

  // OTHER COUNTRIES
  return digits.length >= 7 && digits.length <= 15;
};

const ShippingForm = ({ onNext, onShippingChange }) => {
  const { t } = useLanguage();

  const [shipping, setShipping] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
    phone: "",
  });

  const [phoneError, setPhoneError] = useState("");

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    // PHONE INPUT
    if (name === "phone") {
      updatedValue = value
        .replace(/[^\d+]/g, "")
        .replace(/(?!^)\+/g, "")
        .slice(0, 16);

      setPhoneError("");
    }

    const updatedShipping = {
      ...shipping,
      [name]: updatedValue,
    };

    setShipping(updatedShipping);

    // Clear phone error when country changes
    if (name === "country") {
      setPhoneError("");
    }
  };

  // FORM SUBMIT
  const handleSubmit = (e) => {
    e.preventDefault();

    // PHONE VALIDATION
    if (!isValidPhone(shipping.phone, shipping.country)) {
      setPhoneError(
        `Please enter a valid mobile number for ${
          shipping.country || "your selected country"
        }.`,
      );
      return;
    }

    setPhoneError("");

    // SEND SHIPPING DATA TO CHECKOUT
    onShippingChange(shipping);
    onNext(shipping);
  };

  const inputClass =
    "h-11 w-full min-w-0 rounded-sm bg-[#E5E5E5] px-3 text-xs text-gray-800 outline-none transition focus:ring-1 focus:ring-[#421713] placeholder:text-gray-500 sm:h-[43px] sm:px-4 sm:text-sm";

  return (
    <form onSubmit={handleSubmit} className="w-full min-w-0">
      {/* HEADING */}
      <h2 className="mb-5 flex items-center gap-3 text-base font-normal text-[#222] sm:mb-7 sm:gap-4">
        <Truck
          size={24}
          strokeWidth={1.5}
          className="shrink-0 sm:h-[27px] sm:w-[27px]"
        />

        {t("shippingInformation")}
      </h2>

      {/* FIRST NAME AND LAST NAME */}
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[10px] sm:mb-4">
        <input
          name="firstName"
          value={shipping.firstName}
          onChange={handleChange}
          type="text"
          placeholder={t("firstName")}
          autoComplete="given-name"
          required
          className={inputClass}
        />

        <input
          name="lastName"
          value={shipping.lastName}
          onChange={handleChange}
          type="text"
          placeholder={t("lastName")}
          autoComplete="family-name"
          required
          className={inputClass}
        />
      </div>

      {/* EMAIL */}
      <input
        name="email"
        value={shipping.email}
        onChange={handleChange}
        type="email"
        placeholder={t("email")}
        autoComplete="email"
        required
        className={`${inputClass} mb-3 sm:mb-4`}
      />

      {/* STREET ADDRESS */}
      <input
        name="address"
        value={shipping.address}
        onChange={handleChange}
        type="text"
        placeholder={t("streetAddress")}
        autoComplete="street-address"
        required
        className={`${inputClass} mb-3 sm:mb-4`}
      />

      {/* CITY, POSTAL CODE AND COUNTRY */}
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[10px] sm:mb-4 lg:grid-cols-3">
        {/* CITY */}
        <input
          name="city"
          value={shipping.city}
          onChange={handleChange}
          type="text"
          placeholder={t("city")}
          autoComplete="address-level2"
          required
          className={inputClass}
        />

        {/* POSTAL CODE */}
        <input
          name="postalCode"
          value={shipping.postalCode}
          onChange={handleChange}
          type="text"
          placeholder={t("postalCode")}
          autoComplete="postal-code"
          required
          className={inputClass}
        />

        {/* COUNTRY DROPDOWN */}
        <select
          name="country"
          value={shipping.country}
          onChange={handleChange}
          autoComplete="country-name"
          required
          className={`${inputClass} cursor-pointer text-gray-700`}
        >
          <option value="">{t("country")}</option>

          {countries.map((country) => (
            <option key={country.isoCode} value={country.name}>
              {country.flag} {country.name}
            </option>
          ))}
        </select>
      </div>

      {/* PHONE NUMBER */}
      <div className="mb-6 sm:mb-8">
        <input
          name="phone"
          value={shipping.phone}
          onChange={handleChange}
          type="tel"
          inputMode="tel"
          placeholder={
            shipping.country === "India"
              ? "Phone Number (9876543210)"
              : shipping.country === "United Arab Emirates"
                ? "Phone Number (0501234567)"
                : "Phone Number"
          }
          autoComplete="tel"
          maxLength={16}
          required
          aria-invalid={!!phoneError}
          className={`${inputClass} ${
            phoneError ? "border border-red-500 focus:ring-red-500" : ""
          }`}
        />

        {/* PHONE ERROR */}
        {phoneError && (
          <p className="mt-2 text-xs text-red-600">{phoneError}</p>
        )}

        {!phoneError && (
          <p className="mt-2 text-xs text-gray-400">
            {shipping.country === "India"
              ? "Enter a valid 10-digit Indian mobile number."
              : shipping.country === "United Arab Emirates"
                ? "Enter a valid UAE mobile number."
                : "Enter a valid mobile number for your country."}
          </p>
        )}
      </div>

      {/* CONTINUE BUTTON */}
      <button
        type="submit"
        className="h-11 w-full rounded-sm bg-[#FFC400] px-4 text-xs font-semibold tracking-wide text-black transition hover:bg-yellow-500 sm:h-12 sm:text-sm"
      >
        {t("continueToPayment")}
      </button>
    </form>
  );
};

export default ShippingForm;
