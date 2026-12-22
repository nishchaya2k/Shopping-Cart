import { useEffect } from "react";

/** Calls onEscape when Escape is pressed, while `active` is true. */
const useEscapeKey = (active, onEscape) => {
  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && onEscape();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active, onEscape]);
};

export default useEscapeKey;
