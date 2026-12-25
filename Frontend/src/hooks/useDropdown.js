import { useCallback, useEffect, useRef, useState } from "react";
import useEscapeKey from "./useEscapeKey";

/**
 * Open / closed state for a menu that closes on Escape or a click outside.
 * Put `ref` on the element that wraps both the button and the menu.
 */
const useDropdown = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((wasOpen) => !wasOpen), []);

  useEscapeKey(open, close);

  useEffect(() => {
    if (!open) return undefined;
    const onMouseDown = (event) => {
      if (!ref.current?.contains(event.target)) close();
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [open, close]);

  return { ref, open, toggle, close };
};

export default useDropdown;
