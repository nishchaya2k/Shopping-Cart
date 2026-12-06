import React from "react";

/** Error banner shown above a form's submit button. */
const FormError = ({ message }) =>
  message ? (
    <p
      role="alert"
      className="rounded-lg bg-danger-500/10 px-3.5 py-2.5 text-sm text-danger-600"
    >
      {message}
    </p>
  ) : null;

export default FormError;
