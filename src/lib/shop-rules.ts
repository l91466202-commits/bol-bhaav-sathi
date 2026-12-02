import { z } from 'zod';
export const productInput = z.object({ name: z.string().trim().min(1).max(150), price: z.number().finite().min(0), price_unit: z.enum(['piece', 'kg']).default('piece') });
export const weightInput = z.number().int().min(1).max(1_000_000);
export function productTotal(product: { price: number; price_unit: 'piece' | 'kg' }, grams = 1000) {
  const weight = weightInput.parse(grams);
  return Math.round((product.price_unit === 'kg' ? product.price * weight / 1000 : product.price) * 100) / 100;
}
export function validPin(input: string, configured: string | undefined) {
  return Boolean(configured) && input === configured;
}
export function exactProduct<T extends { name: string }>(output: string, products: T[]) {
  return products.find(p => p.name === output.trim()) ?? null;
}