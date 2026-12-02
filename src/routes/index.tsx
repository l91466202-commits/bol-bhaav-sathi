import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Mic, Search, Square, Volume2, VolumeX, Sparkles, Package, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShopHeader } from '@/components/shop-header';
import { productsQuery, useLiveProducts } from '@/lib/shop-query';
import { matchProduct, speakPrice, transcribe } from '@/lib/shop.functions';
import { productTotal, weightInput } from '@/lib/shop-rules';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Smart Shop — Price Checker' }, { name: 'description', content: 'Check your shop prices by voice or text in Hindi and English.' }, { property: 'og:title', content: 'Smart Shop Price Checker' }, { property: 'og:description', content: 'Your shop prices, just a word away.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery), component: Worker,
});
function Worker() {
  const { data: products } = useSuspenseQuery(productsQuery);
  useLiveProducts();
  const match = useServerFn(matchProduct), speak = useServerFn(speakPrice), stt = useServerFn(transcribe);
  const [text, setText] = useState(''), [busy, setBusy] = useState(false), [recording, setRecording] = useState(false), [speaking, setSpeaking] = useState(false);
  const [result, setResult] = useState<(typeof products)[number] | null>(null), [searched, setSearched] = useState(false);
  const [error, setError] = useState(''), [sound, setSound] = useState(true), [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [quantity, setQuantity] = useState('1'), [weightUnit, setWeightUnit] = useState<'kg' | 'g'>('kg');
  const [history, setHistory] = useState<string[]>([]);
  const recorder = useRef<MediaRecorder | null>(null), audio = useRef<HTMLAudioElement | null>(null), streamRef = useRef<MediaStream | null>(null);
  useEffect(() => () => { streamRef.current?.getTracks().forEach(t => t.stop()); audio.current?.pause(); }, []);
  const liveResult = products.find(p => p.id === result?.id) ?? null;
  const selectedGrams = Number(quantity) * (weightUnit === 'kg' ? 1000 : 1);
  const validWeight = weightInput.safeParse(selectedGrams).success;
  const total = liveResult && (liveResult.price_unit === 'piece' || validWeight) ? productTotal(liveResult, liveResult.price_unit === 'kg' ? selectedGrams : 1000) : null;
  async function play(id: string, grams = selectedGrams) {
    try { const output = await speak({ data: { id, language, grams } }); audio.current?.pause(); const player = new Audio(`data:audio/mpeg;base64,${output.audio}`); audio.current = player; player.onended = () => setSpeaking(false); player.onpause = () => setSpeaking(false); setSpeaking(true); await player.play(); }
    catch (e) { setSpeaking(false); setError(e instanceof Error ? e.message : 'Audio could not play.'); }
  }
  async function search(query: string) {
    if (!query.trim() || busy) return;
    setQuantity('1'); setWeightUnit('kg'); setText(query); setBusy(true); setError(''); setSearched(false); setResult(null);
    try { const found = await match({ data: { text: query } }); setResult(found); setSearched(true); if (found) { setHistory(h => [found.id, ...h.filter(id => id !== found.id)].slice(0, 3)); if (sound) await play(found.id, 1000); } }
    catch (e) { setError(e instanceof Error ? e.message : 'Price check failed.'); }
    finally { setBusy(false); }
  }
  async function toggleRecording() {
    if (recording) { recorder.current?.stop(); setRecording(false); return; }
    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); streamRef.current = stream;
      const rec = new MediaRecorder(stream); recorder.current = rec; const chunks: Blob[] = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = async () => { stream.getTracks().forEach(t => t.stop()); setBusy(true); try { const form = new FormData(); form.append('audio', new File(chunks, 'recording.webm', { type: rec.mimeType })); const words = await stt({ data: form }); setBusy(false); await search(words); } catch (e) { setError(e instanceof Error ? e.message : 'Could not hear you.'); setBusy(false); } };
      rec.start(); setRecording(true);
    } catch { setError('Microphone access is needed to hear the product name. Please allow it in your browser.'); }
  }
  return <div className="dot-field min-h-screen bg-background"><ShopHeader/><main className="mx-auto max-w-6xl px-5 pb-12 pt-8 md:px-8 md:pt-12">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div className="inline-flex items-center gap-2 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-primary"/>Shop counter <span className="mx-1 text-border">/</span> Worker view</div><span className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground"><span className="size-1.5 rounded-full bg-primary"/>Live catalog · {products.length} products</span></div>
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
      <section className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-border bg-card p-6 shadow-[0_28px_60px_-44px_color-mix(in_oklab,var(--foreground)_70%,transparent)] sm:p-8" aria-live="polite">
        <span className="dot-orb pointer-events-none absolute -right-20 -top-20 size-60 opacity-60" aria-hidden="true"/>
        <div className="relative flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground"><span>{liveResult ? 'Matched Price' : 'Smart Shop Price'}</span><span className="inline-flex items-center gap-1.5 rounded-full bg-lime-soft px-3 py-1 text-[11px] font-medium text-primary-foreground"><Sparkles className="size-3.5"/>Live</span></div>
        <div className="relative my-6 text-center sm:text-left">
          {liveResult ? <>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-lime-soft px-3 py-1 text-xs font-semibold text-primary-foreground"><Check size={14}/>{liveResult.name}</div>
            <p className="mt-3 text-6xl font-bold tracking-tight text-foreground sm:text-7xl"><span className="text-4xl font-semibold text-muted-foreground">₹</span>{total === null ? '—' : total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
            <p className="mt-2 text-sm font-medium text-muted-foreground">{liveResult.price_unit === 'kg' ? `₹${liveResult.price.toLocaleString('en-IN')} / kg` : 'Current shop price · per piece'}</p>
            {liveResult.price_unit === 'kg' && <div className="mt-5 rounded-2xl border border-border bg-secondary p-4 text-left">
              <label htmlFor="weight" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Select Weight</label>
              <div className="mt-2 flex gap-2">
                <input id="weight" aria-label="Weight" type="number" min={weightUnit === 'kg' ? '0.001' : '1'} max={weightUnit === 'kg' ? '1000' : '1000000'} step={weightUnit === 'kg' ? '0.001' : '1'} value={quantity} onChange={e => {setQuantity(e.target.value); audio.current?.pause();}} className="shop-input min-w-0 flex-1"/>
                <div className="flex items-center rounded-xl border border-border bg-background p-1">{(['kg','g'] as const).map(unit => <Button key={unit} size="sm" variant={weightUnit === unit ? 'default' : 'ghost'} aria-pressed={weightUnit === unit} className="rounded-lg" onClick={() => {setWeightUnit(unit);setQuantity(String(unit === 'kg' ? selectedGrams / 1000 : selectedGrams));audio.current?.pause();}}>{unit}</Button>)}</div>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">{[250,500,1000,2000].map(grams => <Button key={grams} size="sm" variant={selectedGrams === grams ? 'default' : 'secondary'} aria-pressed={selectedGrams === grams} className="rounded-xl" onClick={() => {setWeightUnit(grams >= 1000 ? 'kg' : 'g');setQuantity(String(grams >= 1000 ? grams / 1000 : grams));audio.current?.pause();}}>{grams >= 1000 ? `${grams / 1000} kg` : `${grams} g`}</Button>)}</div>
              {!validWeight && <p role="alert" className="mt-2 text-xs text-destructive">Enter a weight from 1 g to 1,000 kg.</p>}
            </div>}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90" disabled={liveResult.price_unit === 'kg' && !validWeight} onClick={() => play(liveResult.id, liveResult.price_unit === 'kg' ? selectedGrams : 1000)}><Volume2/>Hear price again</Button>
            </div>
          </> : <>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">The right price.<br/><span className="bg-lime-soft px-1.5">Just a word away.</span></h1>
            <p className="mt-3 text-sm font-medium text-muted-foreground">{busy ? 'One moment… finding your product.' : searched ? 'No matching product. Try another name.' : 'Aapki dukaan. Aapki zubaan. Tap the mic or search below.'}</p>
          </>}
        </div>
        <div className="relative grid grid-cols-2 gap-2.5 pt-2 sm:flex sm:items-center sm:justify-between">
          <Button size="sm" aria-pressed={sound} className="rounded-2xl bg-secondary text-secondary-foreground hover:bg-secondary/80" onClick={() => { setSound(!sound); audio.current?.pause(); }}>{sound ? <Volume2 className="text-primary-foreground"/> : <VolumeX className="text-muted-foreground"/>}Voice {sound ? 'on' : 'off'}</Button>
          <div className="flex items-center rounded-2xl bg-secondary p-1">{(['en','hi'] as const).map(l => <Button key={l} variant={language === l ? 'default' : 'ghost'} size="sm" className={`flex-1 rounded-xl text-xs ${language === l ? '' : 'text-secondary-foreground hover:bg-background hover:text-foreground'}`} onClick={() => setLanguage(l)}>{l === 'en' ? 'English' : 'हिन्दी'}</Button>)}</div>
        </div>
      </section>
      <section className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-border bg-card p-6 sm:p-8">
        <span className="dot-orb pointer-events-none absolute -bottom-24 -left-20 size-56 opacity-40" aria-hidden="true"/>
        <div className="relative flex flex-1 flex-col items-center justify-center py-4 text-center">
          <span className="mb-5 rounded-full bg-lime-soft px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground">{recording ? 'Listening to you' : speaking ? 'Speaking the price' : busy ? 'Checking price' : 'Voice price check'}</span>
          <div className="relative flex size-28 items-center justify-center">
            {(recording || speaking) && <><span className="mic-ripple"/><span className="mic-ripple" style={{ animationDelay: '0.9s' }}/><span className="mic-ripple" style={{ animationDelay: '1.8s' }}/></>}
            <div className={`mic-ring ${recording || speaking ? 'mic-ring-live' : ''}`}/>
            <Button title={recording ? 'Stop recording' : 'Record product name'} aria-label={recording ? 'Stop recording' : 'Record product name'} disabled={busy} onClick={toggleRecording} className={`mic-orb z-10 size-20 rounded-full border-0 [&_svg]:size-8 ${recording || speaking ? 'mic-orb-live' : ''}`}>{recording ? <Square/> : <Mic/>}</Button>
          </div>
          <p className="mt-5 text-base font-semibold">{recording ? 'Listening… tap to finish' : speaking ? 'Sun rahe hain…' : busy ? 'Finding your product…' : 'Boliye, kya price chahiye?'}</p>
          <p className="mt-1.5 text-sm text-muted-foreground">Hindi, English, or a little of both.</p>
        </div>
        <div className="relative mt-4">
          <div className="mb-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"><span className="h-px flex-1 bg-border"/>Or type a product<span className="h-px flex-1 bg-border"/></div>
          <form onSubmit={e => { e.preventDefault(); void search(text); }} className="flex items-center gap-2 rounded-2xl border border-input bg-background p-1.5 pl-4"><Search className="size-5 shrink-0 text-muted-foreground"/><input aria-label="Product name" value={text} onChange={e => setText(e.target.value)} placeholder="e.g. Cotton Kurti" className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none"/><Button type="submit" disabled={busy || recording || !text.trim()} aria-label="Check price" className="size-10 rounded-xl p-0"><ArrowRight/></Button></form>
        </div>
      </section>
    </div>
    {error && <p role="alert" className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
    {history.length > 0 && <section className="mt-8"><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">Recent checks</h2><span className="text-xs text-muted-foreground">This session</span></div><div className="grid gap-3 sm:grid-cols-3">{history.flatMap(id => products.filter(p => p.id === id)).map(p => <Button key={p.id} variant="ghost" disabled={busy || recording} className="h-auto justify-between whitespace-normal rounded-2xl border border-border bg-card p-4 text-left hover:border-primary/60 hover:bg-secondary" onClick={() => search(p.name)}><span className="flex min-w-0 items-center gap-3"><span className="tile-icon flex size-11 shrink-0 items-center justify-center rounded-xl"><Package size={20}/></span><span className="min-w-0"><span className="block text-sm font-semibold text-foreground">{p.name}</span><span className="mt-1 block text-xs text-muted-foreground">₹{p.price} / {p.price_unit}</span></span></span><ArrowUpRight className="shrink-0 text-muted-foreground"/></Button>)}</div></section>}
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground"><span>Made for the everyday shopkeeper.</span><span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary"/>Smart matching with Gemini</span></footer>
  </main></div>;
}
