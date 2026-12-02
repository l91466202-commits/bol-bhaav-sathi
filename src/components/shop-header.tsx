import { Link } from '@tanstack/react-router';
import { ArrowUpRight, ShieldCheck, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function ShopHeader({ admin = false }: { admin?: boolean }) {
  return <header className="border-b border-border/70 bg-background/95 backdrop-blur-md"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 md:px-8"><Link to="/" className="group flex items-center gap-3"><span className="brand-mark flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm"><Bot size={22}/></span><span className="font-script text-4xl font-bold leading-none tracking-tight text-primary">Jarvis</span></Link><Button asChild variant="secondary" className="rounded-full px-4"><Link to={admin ? '/' : '/admin'}>{admin ? 'Price checker' : 'Owner access'}{admin ? <ArrowUpRight/> : <ShieldCheck/>}</Link></Button></div></header>;
}
