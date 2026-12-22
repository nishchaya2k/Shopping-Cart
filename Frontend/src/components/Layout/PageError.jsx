import React from "react";
import { FiAlertCircle } from "react-icons/fi";
import PageLayout from "./PageLayout";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";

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

export default PageError;
