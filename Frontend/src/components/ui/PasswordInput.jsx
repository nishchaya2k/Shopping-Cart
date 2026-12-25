import React, { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import Input from "./Input";

/**
 * Password field with an eye button on the right to show / hide the text.
 * Takes the same props as Input.
 */
const PasswordInput = (props) => {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? FiEyeOff : FiEye;

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      rightElement={
        <button
          type="button"
          onClick={() => setVisible((isVisible) => !isVisible)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-500 hover:bg-ink-50 hover:text-ink-800"
        >
          <Icon className="h-4 w-4" />
        </button>
      }
    />
  );
};

export default PasswordInput;
