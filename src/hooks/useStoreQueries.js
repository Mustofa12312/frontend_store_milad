import { useQuery } from '@tanstack/react-query';
import { storeApi } from '../services/storeApi';

export function useStoreConfig() {
  return useQuery({
    queryKey: ['store-config'],
    queryFn: storeApi.getStoreConfig,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: storeApi.getCategories,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProducts(params) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => storeApi.getProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products-featured'],
    queryFn: storeApi.getFeaturedProducts,
    staleTime: 2 * 60 * 1000,
  });
}

export function useBestSellers() {
  return useQuery({
    queryKey: ['products-best-sellers'],
    queryFn: storeApi.getBestSellers,
    staleTime: 2 * 60 * 1000,
  });
}

export function useProductDetail(slug) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => storeApi.getProductDetail(slug),
    enabled: Boolean(slug),
  });
}
