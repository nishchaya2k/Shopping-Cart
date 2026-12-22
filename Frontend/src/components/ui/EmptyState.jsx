import React from "react";
import { FiPackage } from "react-icons/fi";
import Button from "./Button";

/**
 * Message box for "nothing here" and "couldn't load" situations. Shows
 * `children` under the text, or a button if `onAction` is given.
 */
const EmptyState = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  children,
}) => (
  <div className="flex w-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-ink-200 bg-white px-8 py-16 text-center">
    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-100 text-ink-500">
      {icon ?? <FiPackage className="h-5 w-5" />}
    </div>
    <div className="flex max-w-sm flex-col gap-1">
      <h3 className="text-base font-semibold tracking-tight text-ink-900">
        {title}
      </h3>
      <p className="text-sm text-ink-500">{description}</p>
    </div>
    {children
      ? children
      : onAction && (
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
  </div>
);

export default EmptyState;
