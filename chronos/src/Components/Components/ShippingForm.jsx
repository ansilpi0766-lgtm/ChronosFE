import React, { useState } from "react";
import { Truck } from "lucide-react";
import { Country } from "country-state-city";
import { useLanguage } from "../../Context/LanguageContext";

// Get all countries and sort alphabetically
const countries = Country.getAllCountries().sort((a, b) =>
  a.name.localeCompare(b.name),
);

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    const updatedShipping = {
      ...shipping,
      [name]: value,
    };

    setShipping(updatedShipping);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onShippingChange(shipping);
    onNext();
  };

  const inputClass =
    "h-11 w-full min-w-0 rounded-sm bg-[#E5E5E5] px-3 text-xs text-gray-800 outline-none transition focus:ring-1 focus:ring-[#421713] placeholder:text-gray-500 sm:h-[43px] sm:px-4 sm:text-sm";

  return (
    <form onSubmit={handleSubmit} className="w-full min-w-0">
      {/* Heading */}
      <h2 className="mb-5 flex items-center gap-3 text-base font-normal text-[#222] sm:mb-7 sm:gap-4">
        <Truck
          size={24}
          strokeWidth={1.5}
          className="shrink-0 sm:h-[27px] sm:w-[27px]"
        />
        {t("shippingInformation")}
      </h2>

      {/* First Name and Last Name */}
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

      {/* Email */}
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

      {/* Street Address */}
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

      {/* City, Postal Code and Country */}
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[10px] sm:mb-4 lg:grid-cols-3">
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

        {/* All Countries Dropdown */}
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

      {/* Phone */}
      <input
        name="phone"
        value={shipping.phone}
        onChange={handleChange}
        type="tel"
        placeholder={t("phone")}
        autoComplete="tel"
        required
        className={`${inputClass} mb-6 sm:mb-8`}
      />

      {/* Continue Button */}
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
