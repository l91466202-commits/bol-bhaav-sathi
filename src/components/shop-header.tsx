import { Link } from '@tanstack/react-router';
import { Store, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function ShopHeader({ admin = false }: { admin?: boolean }) {
  return <header className="border-b border-border bg-background"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 md:px-8"><Link to="/" className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Store size={23}/></span><span className="text-xl font-bold">Smart Shop<span className="block text-xs font-normal text-muted-foreground">PRICE CHECKER</span></span></Link><Button asChild variant="ghost"><Link to={admin ? '/' : '/admin'}>{admin ? 'Price checker' : 'Owner access'}{admin ? <ArrowUpRight/> : <ShieldCheck/>}</Link></Button></div></header>;
}