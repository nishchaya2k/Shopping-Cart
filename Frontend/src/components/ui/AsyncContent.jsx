import React from "react";
import EmptyState from "./EmptyState";

/**
 * Shows the right thing for a useFetch result: `skeleton` while
 * loading (or not started yet), a message if it failed, otherwise children(data).
 */
const AsyncContent = ({ request, skeleton, errorTitle, children }) => {
  const { data, loading, error } = request;
  if (error) return <EmptyState title={errorTitle} description={error} />;
  if (loading || !data) return skeleton;
  return children(data);
};

export default AsyncContent;
