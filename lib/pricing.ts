export type ProductPricing = {
  currentPrice: number
  compareAtPrice: number | null
  discountPercent: number
}

export function getProductPricing(basePrice: number, isDraft = false): ProductPricing {
  if (isDraft) {
    return { currentPrice: basePrice, compareAtPrice: null, discountPercent: 0 }
  }

  const currentPrice = basePrice
  const compareAtPrice = Math.round(currentPrice / 0.9)

  return {
    currentPrice,
    compareAtPrice,
    discountPercent: 10,
  }
}
