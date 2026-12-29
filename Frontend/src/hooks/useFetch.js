import { useEffect, useState } from "react";

/**
 * Loads data for a component and tracks loading / error.
 *
 *   const { data, loading, error, reload } = useFetch(() => getOrder(id), [id]);
 *
 * - request: a function from services/ that returns a promise.
 *   Pass null when there's nothing to load yet, e.g. nobody is signed in.
 * - deps: load again when one of these changes.
 * - reload(): load again now, e.g. after deleting something.
 */
const useFetch = (request, deps) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(request));
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false; // true once a newer request has replaced this one

    const load = async () => {
      setLoading(Boolean(request));
      setError(null);
      try {
        const result = request ? await request() : null;
        if (!ignore) setData(result);
      } catch (err) {
        if (ignore) return;
        setData(null);
        setError(err.message);
      }
      if (!ignore) setLoading(false);
    };
    load();

    return () => {
      ignore = true;
    };
    // `request` is a new function on every render, so `deps` decides instead
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadCount]);

  const reload = () => setReloadCount((count) => count + 1);

  return { data, loading, error, reload };
};

export default useFetch;
