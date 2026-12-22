import React, { useCallback, useState } from "react";

import ActiveFilters from "../components/Filter/ActiveFilters";
import FilterSidebar from "../components/Filter/FilterSidebar";
import MobileFilterDrawer from "../components/Filter/MobileFilterDrawer";
import Navbar from "../components/Header/Navbar";
import HomeHeader from "../components/Home/HomeHeader";
import ProductResults from "../components/Home/ProductResults";
import ProductToolbar from "../components/Home/ProductToolbar";
import useCategories from "../hooks/useCategories";
import useProducts from "../hooks/useProducts";

/**
 * Storefront landing page.
 *
 * Layout (lg+):
 *   ┌────────────┬───────────────────────────────────────────────┐
 *   │            │ Page header (count + sort + active filters)    │
 *   │  Sidebar   ├───────────────────────────────────────────────┤
 *   │  (sticky)  │                                                │
 *   │            │   Product grid                                 │
 *   │            │                                                │
 *   └────────────┴───────────────────────────────────────────────┘
 *
 * Below `lg` the sidebar collapses into a slide-in drawer triggered by the
 * "Filters" button in the header row.
 */
const Home = () => {
  const {
    products,
    loading,
    error,
    visibleCount,
    pagination,
    activeFilterCount,
    filters,
    actions,
  } = useProducts();
  const { categories } = useCategories();
  const totalCount = categories.reduce((sum, c) => sum + c.count, 0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Same filters in the sidebar (wide screens) and the drawer (small ones)
  const filterProps = {
    filters,
    actions,
    categories,
    hasActive: activeFilterCount > 0,
  };

  return (
    <>
      <Navbar searchValue={filters.query} onSearchChange={actions.setQuery} />

      <main className="container-page py-5 sm:py-6 lg:py-9">
        <HomeHeader
          categories={categories}
          selected={filters.categories}
          onToggleCategory={actions.toggleCategory}
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          <div className="hidden w-[264px] flex-shrink-0 lg:block xl:w-[272px]">
            <div className="sticky top-[4.75rem]">
              <FilterSidebar {...filterProps} />
            </div>
          </div>

          <section className="min-w-0 flex-1">
            <ProductToolbar
              loading={loading}
              visibleCount={visibleCount}
              totalCount={totalCount}
              activeFilterCount={activeFilterCount}
              onOpenFilters={() => setDrawerOpen(true)}
              sort={filters.sort}
              onSortChange={actions.setSort}
            />
            <ActiveFilters
              categories={filters.categories}
              priceRange={filters.priceRange}
              query={filters.query}
              categoryOptions={categories}
              onRemoveCategory={actions.removeCategory}
              onResetPrice={actions.resetPriceRange}
              onClearQuery={() => actions.setQuery("")}
              onClearAll={actions.resetAll}
              className="mb-4 sm:mb-5"
            />
            <ProductResults
              products={products}
              loading={loading}
              error={error}
              pagination={pagination}
              onPageChange={actions.setPage}
              onResetFilters={actions.resetAll}
            />
          </section>
        </div>
      </main>

      <MobileFilterDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        visibleCount={visibleCount}
        {...filterProps}
      />
    </>
  );
};

export default Home;
