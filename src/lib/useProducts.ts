import { useMemo } from 'react';
import { products } from '../data/products';
import type { Product } from '../data/types';
import { useLocalStore } from './store';
import { adminProductsStore } from './stores';

/** Catálogo completo: productos de prueba + los subidos desde /admin (localStorage). */
export function useAllProducts(): Product[] {
  const local = useLocalStore(adminProductsStore);
  return useMemo(() => (local.length ? [...local, ...products] : products), [local]);
}
