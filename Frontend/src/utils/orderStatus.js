// How each order status looks (Badge tone + label)
export const ORDER_STATUS = {
  placed: { label: "Placed", tone: "brand" },
  shipped: { label: "Shipped", tone: "accent" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export const formatOrderDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

// Short, readable order number from the long database id
export const shortOrderId = (id = "") => `#${id.slice(-8).toUpperCase()}`;

// Button text for moving a seller's items to the next status
export const NEXT_STATUS_ACTION = {
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
};
