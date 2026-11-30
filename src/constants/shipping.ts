export const STANDARD_SHIPPING_USD = 6;
export const FREE_SHIPPING_THRESHOLD_USD = 75;

export function getShippingCostUSD(subtotal: number): number {
  return subtotal > FREE_SHIPPING_THRESHOLD_USD ? 0 : STANDARD_SHIPPING_USD;
}
