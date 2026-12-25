import { useEffect, useState } from "react";
import axios from "axios";
import { fetchDataFromApi } from "../services/api";

/**
 * Small data-fetching hook around `fetchDataFromApi`.
 * Pass `null` as the endpoint to skip the request.
 *
 * @param {string | null} endpoint - API path relative to the base URL
 * @param {object} [params] - query params
 * @returns {{ data: any, loading: boolean, error: string | null, status: number | null }}
 */
const useFetch = (endpoint, params) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(endpoint));
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);

  // Stable key so a new params object with the same values doesn't refetch
  const paramsKey = JSON.stringify(params ?? {});

  useEffect(() => {
    if (!endpoint) {
      setData(null);
      setLoading(false);
      setError(null);
      setStatus(null);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setStatus(null);

    fetchDataFromApi(endpoint, JSON.parse(paramsKey), controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setData(response);
        setLoading(false);
      })
      .catch((err) => {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        setData(null);
        setError(err.message);
        setStatus(err.status ?? null);
        setLoading(false);
      });

    return () => controller.abort();
  }, [endpoint, paramsKey]);

  return { data, loading, error, status };
};

export default useFetch;
