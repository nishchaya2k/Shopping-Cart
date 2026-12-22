import React from "react";

/** A titled part of the seller dashboard. `action` goes on the right. */
const DashboardSection = ({ id, title, action, children }) => (
  <section aria-labelledby={id} className="mt-10">
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg font-bold tracking-tight text-ink-900">
        {title}
      </h2>
      {action}
    </div>
    {children}
  </section>
);

export default DashboardSection;
