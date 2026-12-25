import { useEffect, useState } from "react";

/**
 * Runs an API call (like getMyOrders) and tracks loading / error.
 * Unlike useFetch, it never falls back to the fake store, which is right
 * for signed-in data like orders.
 *
 * @param {() => Promise<any> | null} request - pass null to wait (e.g. not signed in yet)
 * @param {Array} deps - re-run when these change
 * Returns { data, loading, error, reload }; call reload() to fetch again.
 */
const useRequest = (request, deps) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!request) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);

    request()
      .then((result) => !cancelled && setData(result))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const reload = () => setVersion((current) => current + 1);

  return { data, loading, error, reload };
};

export default useRequest;
