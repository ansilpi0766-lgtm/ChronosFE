import React, { useState } from "react";
import { Truck } from "lucide-react";

const ShippingForm = ({ onNext, onShippingChange }) => {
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
        Shipping Information
      </h2>

      {/* First Name and Last Name */}
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[10px] sm:mb-4">
        <input
          name="firstName"
          value={shipping.firstName}
          onChange={handleChange}
          type="text"
          placeholder="First Name"
          autoComplete="given-name"
          required
          className={inputClass}
        />

        <input
          name="lastName"
          value={shipping.lastName}
          onChange={handleChange}
          type="text"
          placeholder="Last Name"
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
        placeholder="Email Address"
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
        placeholder="Street Address / House Name"
        autoComplete="street-address"
        required
        className={`${inputClass} mb-3 sm:mb-4`}
      />

      {/* City */}
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[10px] sm:mb-4 lg:grid-cols-3">
        <input
          name="city"
          value={shipping.city}
          onChange={handleChange}
          type="text"
          placeholder="City"
          autoComplete="address-level2"
          required
          className={inputClass}
        />

        {/* Postal Code */}
        <input
          name="postalCode"
          value={shipping.postalCode}
          onChange={handleChange}
          type="text"
          placeholder="Postal Code"
          autoComplete="postal-code"
          required
          className={inputClass}
        />

        {/* Country */}
        <select
          name="country"
          value={shipping.country}
          onChange={handleChange}
          autoComplete="country-name"
          required
          className={`${inputClass} text-gray-600`}
        >
          <option value="">Country</option>
          <option value="India">India</option>
          <option value="USA">USA</option>
          <option value="UK">UK</option>
        </select>
      </div>

      {/* Phone */}
      <input
        name="phone"
        value={shipping.phone}
        onChange={handleChange}
        type="tel"
        placeholder="Phone Number"
        autoComplete="tel"
        required
        className={`${inputClass} mb-6 sm:mb-8`}
      />

      {/* Continue Button */}
      <button
        type="submit"
        className="h-11 w-full rounded-sm bg-[#FFC400] px-4 text-xs font-semibold tracking-wide text-black transition hover:bg-yellow-500 sm:h-12 sm:text-sm"
      >
        CONTINUE TO PAYMENT
      </button>
    </form>
  );
};

export default ShippingForm;
