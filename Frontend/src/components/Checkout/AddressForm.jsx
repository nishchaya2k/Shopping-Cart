import React from "react";
import Input from "../ui/Input";

// Street, city, postal code, country: shared by the shipping and shop forms
export const ADDRESS_LINE_FIELDS = [
  {
    name: "line1",
    label: "Address",
    autoComplete: "street-address",
    wide: true,
  },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code" },
  { name: "country", label: "Country", autoComplete: "country-name" },
];

const SHIPPING_FIELDS = [
  { name: "fullName", label: "Full name", autoComplete: "name", wide: true },
  ...ADDRESS_LINE_FIELDS,
  {
    name: "phone",
    label: "Phone (optional)",
    autoComplete: "tel",
    type: "tel",
  },
];

export const REQUIRED_ADDRESS_FIELDS = [
  "fullName",
  "line1",
  "city",
  "postalCode",
  "country",
];

/**
 * Address fields (shipping by default; pass `fields` for other forms).
 * The parent owns the values: `address` is an object,
 * `onChange(name, value)` updates one field.
 */
const AddressForm = ({
  address,
  onChange,
  errors = {},
  fields = SHIPPING_FIELDS,
}) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    {fields.map(({ name, label, autoComplete, type = "text", wide }) => (
      <Input
        key={name}
        id={`address-${name}`}
        name={name}
        type={type}
        label={label}
        autoComplete={autoComplete}
        value={address[name] ?? ""}
        onChange={(event) => onChange(name, event.target.value)}
        error={errors[name]}
        className={wide ? "sm:col-span-2" : undefined}
      />
    ))}
  </div>
);

export default AddressForm;
