import React, { Suspense, useEffect } from "react";
import { useLocation, useRoutes } from "react-router-dom";
import { useDispatch } from "react-redux";

import AssistantWidget from "./components/Assistant/AssistantWidget";
import ErrorBoundary from "./components/Layout/ErrorBoundary";
import PageError from "./components/Layout/PageError";
import PageLoader from "./components/Layout/PageLoader";
import { loadCurrentUser } from "./redux/Slices/AuthSlice";
import { ROUTES } from "./routes";

/**
 * Root layout. Each page renders its own Navbar so it can wire page-specific
 * state (e.g. the Home page passes the search value into it).
 */
const App = () => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const page = useRoutes(ROUTES);

  useEffect(() => {
    dispatch(loadCurrentUser());
  }, [dispatch]);

  return (
    <>
      <ErrorBoundary resetKey={pathname} fallback={<PageError />}>
        <Suspense fallback={<PageLoader />}>{page}</Suspense>
      </ErrorBoundary>
      <AssistantWidget />
    </>
  );
};

export default App;
