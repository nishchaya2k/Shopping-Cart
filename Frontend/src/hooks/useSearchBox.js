import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

const TYPING_PAUSE = 300;

/**
 * State of the navbar search box. The search itself lives in the URL
 * (/?q=shirt), so it survives a refresh and the Back button.
 *
 * On Home the results follow what you type. On other pages nothing happens
 * until Enter, which opens Home with the results.
 */
const useSearchBox = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const onHome = pathname === "/";
  const urlQuery = (onHome && params.get("q")) || "";

  const [text, setText] = useState(urlQuery);
  const applied = useRef(urlQuery); // the search this box last put in the URL
  const timer = useRef(null);

  // The URL changed some other way (Back, "Clear all", the logo): follow it
  useEffect(() => {
    if (urlQuery === applied.current) return;
    applied.current = urlQuery;
    clearTimeout(timer.current);
    setText(urlQuery);
  }, [urlQuery]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = useCallback(
    (value) => {
      clearTimeout(timer.current);
      const query = value.trim();
      if (onHome) {
        applied.current = query;
        setParams(query ? { q: query } : {}, { replace: true });
      } else if (query) {
        navigate(`/?${new URLSearchParams({ q: query })}`);
        window.scrollTo(0, 0);
      }
    },
    [onHome, navigate, setParams],
  );

  const onChange = (value) => {
    setText(value);
    clearTimeout(timer.current);
    if (onHome) timer.current = setTimeout(() => apply(value), TYPING_PAUSE);
  };

  return { value: text, onChange, onSubmit: () => apply(text) };
};

export default useSearchBox;
