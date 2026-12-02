import { describe, it, expect } from 'vitest';
import { validPin, exactProduct, productInput, productTotal, weightInput } from '@/lib/shop-rules';
describe('Shop rules', () => {
 it('saves kg rates while keeping existing products per piece', () => {expect(productInput.parse({name:'Rice',price:80,price_unit:'kg'}).price_unit).toBe('kg');expect(productInput.parse({name:'Suit',price:400}).price_unit).toBe('piece');expect(productInput.safeParse({name:'Rice',price:80,price_unit:'invalid'}).success).toBe(false);});
 it('calculates rupees from the per-kg rate and selected weight', () => {expect(productTotal({price:80,price_unit:'kg'},250)).toBe(20);expect(productTotal({price:80,price_unit:'kg'},500)).toBe(40);expect(productTotal({price:80,price_unit:'kg'},1000)).toBe(80);expect(productTotal({price:80,price_unit:'kg'},2000)).toBe(160);expect(productTotal({price:79.99,price_unit:'kg'},250)).toBe(20);});
 it('does not multiply per-piece prices by weight', () => {expect(productTotal({price:400,price_unit:'piece'},2000)).toBe(400);});
 it('rejects zero, negative, fractional-gram, and excessive weights', () => {for(const grams of [0,-1,0.5,1_000_001]) expect(weightInput.safeParse(grams).success).toBe(false);expect(weightInput.safeParse(1).success).toBe(true);});
 it('allows only the configured owner PIN', () => { expect(validPin('1234','1234')).toBe(true);expect(validPin('4321','1234')).toBe(false);expect(validPin('',undefined)).toBe(false); });
 it('returns only an exact catalog name or no match', () => { const products=[{name:'Ladies Suit',price:400}];expect(exactProduct('Ladies Suit',products)?.price).toBe(400);expect(exactProduct('NOT_FOUND',products)).toBeNull();expect(exactProduct('Suit',products)).toBeNull(); });
 it('validates product name and nonnegative rupee price', () => {expect(productInput.safeParse({name:'Ladies Suit',price:400}).success).toBe(true);expect(productInput.safeParse({name:'',price:400}).success).toBe(false);expect(productInput.safeParse({name:'Suit',price:-1}).success).toBe(false);});
});
