import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";

/** Labelled multi-line text box, styled like Input. */
const TextArea = ({ id, label, className, rows = 4, ...rest }) => (
  <div className={joinClassNames("flex flex-col gap-1.5", className)}>
    <label htmlFor={id} className="text-sm font-medium text-ink-800">
      {label}
    </label>
    <textarea
      id={id}
      rows={rows}
      className="w-full rounded-lg border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-[border-color,box-shadow] duration-150 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
      {...rest}
    />
  </div>
);

export default TextArea;
