export const PRICE_RANGE = {
  min: 0,
  max: 1000,
  step: 10,
};

export const DEFAULT_PRICE_RANGE = [PRICE_RANGE.min, PRICE_RANGE.max];

/** True when the price filter isn't narrowing anything down. */
export const isDefaultPriceRange = ([min, max]) =>
  min === PRICE_RANGE.min && max === PRICE_RANGE.max;
