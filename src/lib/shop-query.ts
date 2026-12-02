import { queryOptions, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { listProducts } from './shop.functions';
export const productsQuery = queryOptions({ queryKey: ['products'], queryFn: () => listProducts(), staleTime: 10_000 });
export function useLiveProducts() {
  const client = useQueryClient();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => client.invalidateQueries({ queryKey: ['products'] }), 100); };
    const channel = supabase.channel(`catalog-${crypto.randomUUID()}`).on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, refresh).subscribe(status => { if (status === 'SUBSCRIBED') refresh(); });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [client]);
}