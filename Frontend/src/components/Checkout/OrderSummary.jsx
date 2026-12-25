import React from "react";
import Card from "../ui/Card";
import { formatCurrency } from "../../utils/formatters";
import { FREE_SHIPPING_THRESHOLD, TAX_RATE } from "../../utils/cartTotals";
import { joinClassNames } from "../../utils/joinClassNames";

const Row = ({ label, value }) => (
  <div className="flex items-baseline justify-between gap-4 text-ink-600">
    <dt className="truncate">{label}</dt>
    <dd className="text-ink-900 tabular-nums">{value}</dd>
  </div>
);

/**
 * Subtotal / shipping / tax / total box.
 * Used by the Cart page, Checkout page and Order details page.
 * `children` goes under the total (e.g. a button).
 */
const OrderSummary = ({
  totals,
  title = "Order summary",
  children,
  className,
}) => (
  <Card
    as="aside"
    aria-label={title}
    className={joinClassNames("h-fit p-6", className)}
  >
    <h2 className="text-base font-semibold tracking-tight text-ink-900">
      {title}
    </h2>
    <dl className="mt-4 flex flex-col gap-3 text-sm">
      <Row label="Subtotal" value={formatCurrency(totals.subtotal)} />
      <Row
        label={
          totals.shipping === 0
            ? "Shipping"
            : `Shipping (under ${formatCurrency(FREE_SHIPPING_THRESHOLD)})`
        }
        value={
          totals.shipping === 0 ? (
            <span className="font-medium text-brand-700">Free</span>
          ) : (
            formatCurrency(totals.shipping)
          )
        }
      />
      <Row
        label={`Tax (${Math.round(TAX_RATE * 100)}%)`}
        value={formatCurrency(totals.tax)}
      />
    </dl>
    <div className="my-4 h-px w-full bg-ink-200" />
    <div className="flex items-baseline justify-between">
      <span className="text-sm font-medium text-ink-700">Total</span>
      <span className="text-2xl font-bold tracking-tight text-ink-900 tabular-nums">
        {formatCurrency(totals.total)}
      </span>
    </div>
    {children}
  </Card>
);

export default OrderSummary;
