import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Button from "../ui/Button";

/** Previous / Next pager. Renders nothing when there is only one page. */
const Pagination = ({ page, totalPages, onChange, className }) => {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-center gap-3 ${className ?? ""}`}
    >
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<FiChevronLeft className="h-4 w-4" />}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      <span className="text-sm tabular-nums text-ink-600">
        Page <span className="font-semibold text-ink-900">{page}</span> of{" "}
        {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        rightIcon={<FiChevronRight className="h-4 w-4" />}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
};

export default Pagination;
