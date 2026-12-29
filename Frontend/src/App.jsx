import React, { Suspense, useEffect } from "react";
import { useLocation, useRoutes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiAlertCircle } from "react-icons/fi";

import AssistantWidget from "./components/Assistant/AssistantWidget";
import ErrorBoundary from "./components/Layout/ErrorBoundary";
import PageLayout from "./components/Layout/PageLayout";
import Button from "./components/ui/Button";
import EmptyState from "./components/ui/EmptyState";
import Skeleton from "./components/ui/Skeleton";
import { ROUTES } from "./routes";
import { loadCurrentUser } from "./redux/Slices/AuthSlice";

/** Shown for a moment while a page's code is downloading. */
const PageLoader = () => (
  <PageLayout>
    <Skeleton className="mb-8 h-9 w-48" />
    <Skeleton className="h-64 w-full" rounded="rounded-2xl" />
  </PageLayout>
);

const PageError = () => (
  <PageLayout>
    <EmptyState
      title="This page couldn't load"
      description="Check your connection and reload the page."
      icon={<FiAlertCircle className="h-5 w-5" />}
    >
      <Button variant="brand" onClick={() => window.location.reload()}>
        Reload page
      </Button>
    </EmptyState>
  </PageLayout>
);

/**
 * Root layout. Each page renders its own Navbar (most through PageLayout).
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
