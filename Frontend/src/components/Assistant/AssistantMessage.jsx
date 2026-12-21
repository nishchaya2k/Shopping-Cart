import React, { useState } from "react";
import { FiAlertCircle } from "react-icons/fi";

import FormattedText from "./FormattedText";
import AssistantProductCard from "./AssistantProductCard";
import AssistantCartCard from "./AssistantCartCard";
import AssistantOrderCard from "./AssistantOrderCard";
import AddToCartProposal from "./AddToCartProposal";
import { cn } from "../../utils/cn";

const PRODUCTS_SHOWN_AT_FIRST = 4;

const ProductList = ({ products, onOpen }) => {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll
    ? products
    : products.slice(0, PRODUCTS_SHOWN_AT_FIRST);
  return (
    <div className="space-y-2">
      {visible.map((product) => (
        <AssistantProductCard
          key={product.id}
          product={product}
          onOpen={onOpen}
        />
      ))}
      {products.length > visible.length && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="text-xs font-medium text-brand-700 hover:underline"
        >
          Show {products.length - visible.length} more
        </button>
      )}
    </div>
  );
};

const Display = ({ display, onOpen, onResolve }) => {
  switch (display.type) {
    case "products":
      return <ProductList products={display.products} onOpen={onOpen} />;
    case "cart":
      return <AssistantCartCard cart={display.cart} onOpen={onOpen} />;
    case "orders":
      return (
        <div className="space-y-2">
          {display.orders.map((order) => (
            <AssistantOrderCard key={order.id} order={order} onOpen={onOpen} />
          ))}
        </div>
      );
    case "proposal":
      return <AddToCartProposal display={display} onResolve={onResolve} />;
    default:
      return null;
  }
};

const TypingDots = () => (
  <span className="inline-flex gap-1" aria-hidden>
    {[0, 150, 300].map((delay) => (
      <span
        key={delay}
        className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400"
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </span>
);

const AssistantMessage = ({ message, onOpen, onResolveDisplay }) => {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ink-900 px-3.5 py-2 text-[13px] leading-relaxed text-white">
          {message.text}
        </p>
      </div>
    );
  }

  const { text, displays = [], status, pending, error } = message;
  return (
    <div className="flex flex-col gap-2">
      {(text || (pending && !displays.length)) && (
        <div
          className={cn(
            "max-w-[92%] rounded-2xl rounded-bl-md bg-ink-100 px-3.5 py-2 text-[13px] leading-relaxed text-ink-800",
          )}
        >
          {text ? <FormattedText text={text} /> : <TypingDots />}
        </div>
      )}
      {displays.map((display) => (
        <Display
          key={display.key}
          display={display}
          onOpen={onOpen}
          onResolve={(outcome, note) =>
            onResolveDisplay(message.id, display.key, outcome, note)
          }
        />
      ))}
      {status && (
        <p className="text-2xs text-ink-500" aria-live="polite">
          {status}…
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="inline-flex items-start gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
};

export default AssistantMessage;
