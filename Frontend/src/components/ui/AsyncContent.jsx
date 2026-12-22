import React from "react";
import EmptyState from "./EmptyState";

/**
 * Shows the right thing for a useRequest / useFetch result: `skeleton` while
 * loading, a message if it failed, otherwise children(data).
 */
const AsyncContent = ({ request, skeleton, errorTitle, children }) => {
  const { data, loading, error } = request;
  if (loading) return skeleton;
  if (error) return <EmptyState title={errorTitle} description={error} />;
  return children(data);
};

export default AsyncContent;
