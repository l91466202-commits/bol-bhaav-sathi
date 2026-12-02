import { useState } from 'react';
import { Delete, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { applyOperator, formatNumber, percentOf, type CalcOp } from '@/lib/calculator-rules';

type Key = { label: string; kind: 'digit' | 'op' | 'clear' | 'back' | 'percent' | 'equals' | 'dot'; span?: boolean };

const KEYS: Key[] = [
  { label: 'C', kind: 'clear' }, { label: '', kind: 'back' }, { label: '', kind: 'percent' }, { label: '÷', kind: 'op' },
  { label: '7', kind: 'digit' }, { label: '8', kind: 'digit' }, { label: '9', kind: 'digit' }, { label: '×', kind: 'op' },
  { label: '4', kind: 'digit' }, { label: '5', kind: 'digit' }, { label: '6', kind: 'digit' }, { label: '-', kind: 'op' },
  { label: '1', kind: 'digit' }, { label: '2', kind: 'digit' }, { label: '3', kind: 'digit' }, { label: '+', kind: 'op' },
  { label: '0', kind: 'digit', span: true }, { label: '.', kind: 'dot' }, { label: '=', kind: 'equals' },
];

const OPS: CalcOp[] = ['+', '-', '×', '÷'];

export function ShopCalculator() {
  const [entry, setEntry] = useState('0'), [acc, setAcc] = useState<number | null>(null), [op, setOp] = useState<CalcOp | null>(null), [done, setDone] = useState(false);
  const expression = op && acc !== null ? `${formatNumber(acc)} ${op}` : '';

  function press(key: Key) {
    if (key.kind === 'clear') { setEntry('0'); setAcc(null); setOp(null); setDone(false); return; }
    if (key.kind === 'back') { setDone(false); setEntry(e => (e.length > 1 ? e.slice(0, -1) : '0')); return; }
    if (key.kind === 'percent') { setDone(false); setEntry(e => String(percentOf(Number(e) || 0))); return; }
    if (key.kind === 'dot') { setDone(false); setEntry(e => (e.includes('.') ? e : `${e}.`)); return; }
    if (key.kind === 'digit') {
      setEntry(e => (done || e === '0' ? key.label : e.length < 12 ? e + key.label : e));
      setDone(false);
      return;
    }
    if (key.kind === 'op') {
      const next = key.label as CalcOp;
      if (acc !== null && op && !done && entry !== '') {
        const total = applyOperator(acc, Number(entry), op);
        setAcc(total); setEntry(String(total)); setOp(next);
      } else {
        const value = Number(entry) || 0;
        setAcc(value); setEntry(''); setOp(next);
      }
      setDone(false);
      return;
    }
    if (key.kind === 'equals' && op && acc !== null) {
      const total = applyOperator(acc, Number(entry || '0'), op);
      setEntry(String(total)); setAcc(null); setOp(null); setDone(true);
    }
  }

  return <section className="enter-up enter-delay-3 mx-auto mt-8 w-full max-w-3xl rounded-[28px] border border-border bg-card p-6 sm:p-8">
    <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8">
      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Quick calculator</h2>
          <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-primary">Rate × qty</span>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">Price, quantity ya discount — yahi par total nikal lein.</p>
        <div className="mt-5 rounded-2xl border border-border bg-background px-4 py-3 text-right">
          <p className="h-4 truncate text-xs font-medium uppercase tracking-wider text-muted-foreground">{expression || '\u00a0'}</p>
          <p className="mt-1 truncate text-4xl font-bold tracking-tight text-foreground sm:text-5xl"><span className="mr-1 text-xl font-semibold text-muted-foreground">₹</span>{formatNumber(Number(entry) || 0)}</p>
        </div>
      </div>
      <div className="grid w-full max-w-[19rem] grid-cols-4 gap-2 justify-self-center sm:w-[19rem]">
        {KEYS.map(key => {
          const active = key.kind === 'op' && op === (key.label as CalcOp) && acc !== null;
          return <Button
            key={`${key.kind}-${key.label}`}
            type="button"
            aria-label={key.kind === 'back' ? 'Delete last digit' : key.kind === 'percent' ? 'Percent' : key.kind === 'clear' ? 'Clear' : key.label}
            onClick={() => press(key)}
            className={`h-14 rounded-2xl border text-lg font-semibold ${key.span ? 'col-span-2' : ''} ${
              key.kind === 'equals' ? 'border-0 bg-primary text-primary-foreground hover:bg-primary/90'
              : key.kind === 'op' ? `border-border ${active ? 'bg-accent text-primary' : 'bg-secondary text-primary'} hover:bg-accent`
              : key.kind === 'clear' || key.kind === 'back' || key.kind === 'percent' ? 'border-border bg-muted text-foreground hover:bg-accent hover:text-primary'
              : 'border-border bg-secondary text-foreground hover:bg-accent'}`}>
            {key.kind === 'back' ? <Delete className="size-5" /> : key.kind === 'percent' ? <Percent className="size-5" /> : key.label}
          </Button>;
        })}
      </div>
    </div>
  </section>;
}
