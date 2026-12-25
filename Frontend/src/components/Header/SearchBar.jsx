import React, { useEffect, useRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { joinClassNames } from "../../utils/joinClassNames";

const IS_APPLE = /Mac|iPhone|iPad/.test(navigator.platform);
const SHORTCUT = IS_APPLE ? "⌘K" : "Ctrl K";

// ⌘K or Ctrl+K moves to the search box. The navbar has two boxes (wide and
// small screens); the hidden one ignores it.
const useSearchShortcut = (inputRef) => {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key.toLowerCase() !== "k" || !inputRef.current.offsetParent) {
        return;
      }
      event.preventDefault();
      inputRef.current.focus();
      inputRef.current.select();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [inputRef]);
};

/** Navbar search input. See useSearch for what typing and Enter do. */
const SearchBar = ({
  value,
  onChange,
  onSubmit,
  inputId = "navbar-search",
}) => {
  const inputRef = useRef(null);
  useSearchShortcut(inputRef);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form role="search" onSubmit={handleSubmit}>
      <label
        htmlFor={inputId}
        className={joinClassNames(
          "group relative flex h-10 w-full items-center rounded-lg bg-ink-50 ring-1 ring-inset ring-ink-200/70 transition-[background-color,box-shadow,ring-color] duration-200 ease-out",
          "hover:bg-ink-100/90 hover:ring-ink-200",
          /* Inset ring matches border-radius — no square “offset” box */
          "focus-within:bg-white focus-within:ring-2 focus-within:ring-inset focus-within:ring-brand-500/25",
        )}
      >
        <FiSearch
          aria-hidden
          className="ml-3 h-4 w-4 shrink-0 text-ink-400 transition-colors duration-150 group-focus-within:text-ink-600"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search products, categories…"
          className="min-w-0 flex-1 rounded-md bg-transparent py-2 pl-2.5 pr-2 text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus-visible:ring-0"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-500 transition-colors duration-150 hover:bg-ink-200/80 hover:text-ink-800 active:scale-[0.97]"
          >
            <FiX className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="mr-2.5 hidden shrink-0 rounded-md border border-ink-200/90 bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-ink-400 shadow-xs sm:inline-flex">
            {SHORTCUT}
          </kbd>
        )}
      </label>
    </form>
  );
};

export default SearchBar;
