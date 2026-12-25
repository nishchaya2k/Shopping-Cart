import React from "react";

/** A shipping address on separate lines. */
const ShippingAddress = ({ address }) => (
  <address className="text-sm not-italic leading-relaxed text-ink-700">
    {address.fullName}
    <br />
    {address.line1}
    <br />
    {address.city} {address.postalCode}
    <br />
    {address.country}
    {address.phone && (
      <>
        <br />
        {address.phone}
      </>
    )}
  </address>
);

export default ShippingAddress;
