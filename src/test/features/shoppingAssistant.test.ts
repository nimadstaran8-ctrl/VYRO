import { describe, expect, it } from 'vitest';
import { products } from '../../data/mock/products';
import { recommendForShoppingRequest } from '../../features/shopping-assistant/recommendations';
import type { Product } from '../../types';

function catalogItem(id: string, attributes: Partial<Product> = {}): Product {
  return {
    ...products[0],
    id,
    category: 'glasses',
    colors: ['Black'],
    tags: ['wayfarer'],
    status: 'active',
    stock: 5,
    ...attributes,
  };
}

describe('shopping assistant', () => {
  it('matches Persian face shape and color while treating the hat as context', () => {
    const catalog = [
      catalogItem('matching'),
      catalogItem('hat', { category: 'hat' }),
      catalogItem('wrong-frame', { tags: ['round'] }),
      catalogItem('wrong-color', { colors: ['White'] }),
      catalogItem('sold-out', { status: 'out-of-stock' }),
      catalogItem('draft', { status: 'draft' }),
      catalogItem('zero-stock', { stock: 0 }),
    ];

    const results = recommendForShoppingRequest(catalog, 'یه عينك برای صورت گرد می‌خوام که با کلاه مشکی ست بشه.');

    expect(results.map(({ product }) => product.id)).toEqual(['matching']);
    expect(results[0].reasons).toEqual(['face', 'color']);
  });

  it('ranks up to three in-stock matches and returns their current catalog data', () => {
    const catalog = [
      catalogItem('first', { priceUSD: 84, primaryImage: '/images/updated.jpg', rating: 5 }),
      catalogItem('second', { rating: 4.9 }),
      catalogItem('third', { rating: 4.8 }),
      catalogItem('fourth', { rating: 4.7 }),
    ];

    const results = recommendForShoppingRequest(catalog, 'black sunglasses for a round face');

    expect(results.map(({ product }) => product.id)).toEqual(['first', 'second', 'third']);
    expect(results[0].product).toMatchObject({ priceUSD: 84, primaryImage: '/images/updated.jpg' });
  });

  it('does not recommend an arbitrary product when the request contains no catalog preferences', () => {
    expect(recommendForShoppingRequest([catalogItem('available')], 'سلام')).toEqual([]);
  });

  it('finds suggestions for the example using the bundled catalog', () => {
    const results = recommendForShoppingRequest(products, 'یه عینک برای صورت گرد می‌خوام که با کلاه مشکی ست بشه.');
    expect(results.length).toBeGreaterThan(0);
  });
});
