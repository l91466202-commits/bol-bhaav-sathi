import { describe, it, expect } from 'vitest';
import { validPin, exactProduct, productInput } from '@/lib/shop-rules';
describe('Shop rules', () => {
 it('allows only the configured owner PIN', () => { expect(validPin('1234','1234')).toBe(true);expect(validPin('4321','1234')).toBe(false);expect(validPin('',undefined)).toBe(false); });
 it('returns only an exact catalog name or no match', () => { const products=[{name:'Ladies Suit',price:400}];expect(exactProduct('Ladies Suit',products)?.price).toBe(400);expect(exactProduct('NOT_FOUND',products)).toBeNull();expect(exactProduct('Suit',products)).toBeNull(); });
 it('validates product name and nonnegative rupee price', () => {expect(productInput.safeParse({name:'Ladies Suit',price:400}).success).toBe(true);expect(productInput.safeParse({name:'',price:400}).success).toBe(false);expect(productInput.safeParse({name:'Suit',price:-1}).success).toBe(false);});
});
