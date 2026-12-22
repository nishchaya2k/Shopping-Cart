import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FiMessageCircle } from "react-icons/fi";
import Button from "../ui/Button";

/** What guests see instead of the chat. */
const AssistantSignIn = () => {
  const { pathname } = useLocation();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <FiMessageCircle className="h-5 w-5" />
      </span>
      <p className="text-sm font-medium text-ink-900">
        Sign in to chat with the assistant
      </p>
      <p className="text-xs text-ink-500">
        It can find products, fill your cart and check your orders.
      </p>
      <Link to="/login" state={{ from: pathname }}>
        <Button variant="brand" size="sm">
          Sign in
        </Button>
      </Link>
    </div>
  );
};

export default AssistantSignIn;
