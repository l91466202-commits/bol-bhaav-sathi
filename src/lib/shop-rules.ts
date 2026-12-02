import { z } from 'zod';
export const productInput = z.object({ name: z.string().trim().min(1).max(150), price: z.number().finite().min(0) });
export function validPin(input: string, configured: string | undefined) {
  return Boolean(configured) && input === configured;
}
export function exactProduct<T extends { name: string }>(output: string, products: T[]) {
  return products.find(p => p.name === output.trim()) ?? null;
}