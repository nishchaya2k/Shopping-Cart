import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { FiCheck, FiTruck } from "react-icons/fi";

import Button from "../ui/Button";
import { NEXT_STATUS_ACTION } from "../../utils/orderStatus";
import { updateSellerOrderStatus } from "../../services/sellerApi";

const ICONS = {
  shipped: <FiTruck className="h-3.5 w-3.5" />,
  delivered: <FiCheck className="h-3.5 w-3.5" />,
};

/**
 * "Mark as shipped" / "Mark as delivered" for a seller's order, or for one
 * item in it (with productId). Shows nothing once there's no next step.
 * Calls onUpdated(order) with the updated seller order.
 */
const UpdateStatusButton = ({
  orderId,
  productId,
  nextStatus,
  onUpdated,
  size = "sm",
  variant = "brand",
}) => {
  const [saving, setSaving] = useState(false);
  if (!NEXT_STATUS_ACTION[nextStatus]) return null;

  const onClick = async (event) => {
    // The button can sit inside a link (order cards)
    event.preventDefault();
    setSaving(true);
    try {
      const order = await updateSellerOrderStatus(
        orderId,
        nextStatus,
        productId,
      );
      toast.success(`Marked as ${nextStatus}`);
      onUpdated?.(order);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      loading={saving}
      leftIcon={ICONS[nextStatus]}
      onClick={onClick}
    >
      {NEXT_STATUS_ACTION[nextStatus]}
    </Button>
  );
};

export default UpdateStatusButton;
