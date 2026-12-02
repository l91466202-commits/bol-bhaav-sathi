import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Mic, Search, Square, Volume2, VolumeX, Sparkles, Package, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShopHeader } from '@/components/shop-header';
import { productsQuery, useLiveProducts } from '@/lib/shop-query';
import { matchProduct, speakPrice, transcribe } from '@/lib/shop.functions';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Smart Shop — Price Checker' }, { name: 'description', content: 'Check your shop prices by voice or text in Hindi and English.' }, { property: 'og:title', content: 'Smart Shop Price Checker' }, { property: 'og:description', content: 'Your shop prices, just a word away.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery), component: Worker,
});
function Worker() {
  const { data: products } = useSuspenseQuery(productsQuery);
  useLiveProducts();
  const match = useServerFn(matchProduct), speak = useServerFn(speakPrice), stt = useServerFn(transcribe);
  const [text, setText] = useState(''), [busy, setBusy] = useState(false), [recording, setRecording] = useState(false);
  const [result, setResult] = useState<(typeof products)[number] | null>(null), [searched, setSearched] = useState(false);
  const [error, setError] = useState(''), [sound, setSound] = useState(true), [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [history, setHistory] = useState<string[]>([]);
  const recorder = useRef<MediaRecorder | null>(null), audio = useRef<HTMLAudioElement | null>(null), streamRef = useRef<MediaStream | null>(null);
  useEffect(() => () => { streamRef.current?.getTracks().forEach(t => t.stop()); audio.current?.pause(); }, []);
  const liveResult = products.find(p => p.id === result?.id) ?? null;
  async function play(id: string) {
    try { const output = await speak({ data: { id, language } }); audio.current?.pause(); const player = new Audio(`data:audio/mpeg;base64,${output.audio}`); audio.current = player; await player.play(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Audio could not play.'); }
  }
  async function search(query: string) {
    if (!query.trim() || busy) return;
    setText(query); setBusy(true); setError(''); setSearched(false); setResult(null);
    try { const found = await match({ data: { text: query } }); setResult(found); setSearched(true); if (found) { setHistory(h => [found.id, ...h.filter(id => id !== found.id)].slice(0, 3)); if (sound) await play(found.id); } }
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
  return <div className="min-h-screen bg-background"><ShopHeader/><main className="mx-auto max-w-6xl px-5 pb-12 pt-10 md:px-8 md:pt-14">
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><div className="inline-flex items-center gap-2 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-primary"/>Shop counter <span className="mx-2 text-border">/</span> Worker view</div><span className="flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-primary"><span className="size-1.5 rounded-full bg-primary"/>Live catalog · {products.length} products</span></div>
    <div className="mb-10"><h1 className="text-4xl font-semibold leading-tight md:text-5xl">The right price.<br/><span className="text-primary">Just a word away.</span></h1><p className="mt-4 text-base text-muted-foreground">Aapki dukaan. Aapki zubaan.</p></div>
    <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
      <section><div className="voice-area flex min-h-72 flex-col items-center justify-center rounded-lg bg-secondary px-6 py-7 text-center"><span className="mb-5 text-xs font-semibold uppercase text-secondary-foreground">{recording ? 'Listening to you' : busy ? 'Checking your price' : 'Voice price check'}</span><div className="relative flex size-28 items-center justify-center"><div className="mic-ring"/><Button title={recording ? 'Stop recording' : 'Record product name'} aria-label={recording ? 'Stop recording' : 'Record product name'} disabled={busy} onClick={toggleRecording} className={`z-10 size-20 rounded-full [&_svg]:size-8 ${recording ? 'animate-pulse' : ''}`}>{recording ? <Square/> : <Mic/>}</Button></div><p className="mt-4 font-medium">{recording ? 'Listening… tap to finish' : busy ? 'Finding your product…' : 'Boliye, kya price chahiye?'}</p><p className="mt-2 text-sm text-muted-foreground">Hindi, English, or a little of both.</p></div>
      <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border"/>OR TYPE A PRODUCT<span className="h-px flex-1 bg-border"/></div>
      <form onSubmit={e => { e.preventDefault(); void search(text); }} className="flex items-center gap-3 rounded-lg border border-input p-2 pl-4"><Search className="size-5 shrink-0 text-muted-foreground"/><input aria-label="Product name" value={text} onChange={e => setText(e.target.value)} placeholder="e.g. Ladies Suit" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"/><Button type="submit" disabled={busy || recording || !text.trim()} aria-label="Check price" className="size-10 p-0"><ArrowRight/></Button></form>
      <div className="mt-5 flex items-center justify-between"><Button variant="ghost" size="sm" aria-pressed={sound} onClick={() => { setSound(!sound); audio.current?.pause(); }}>{sound ? <Volume2/> : <VolumeX/>}Voice {sound ? 'on' : 'off'}</Button><div className="flex items-center rounded-md border border-border p-1">{(['en','hi'] as const).map(l => <Button key={l} variant={language === l ? 'secondary' : 'ghost'} size="sm" onClick={() => setLanguage(l)}>{l === 'en' ? 'English' : 'हिन्दी'}</Button>)}</div></div>
      </section>
      <section className="flex min-h-96 flex-col border-y border-border py-6 lg:border-t-0 lg:pt-0"><div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground"><span>Your price</span><Sparkles className="size-4 text-primary"/></div><div className="flex flex-1 flex-col items-center justify-center py-9 text-center" aria-live="polite">{liveResult ? <><span className="mb-4 flex items-center gap-2 text-sm text-primary"><Check size={16}/>Product matched</span><h2 className="text-2xl font-medium">{liveResult.name}</h2><p className="mt-3 text-7xl font-semibold text-primary"><span className="text-4xl">₹</span>{Number(liveResult.price).toLocaleString('en-IN')}</p><p className="mt-3 text-sm text-muted-foreground">Current shop price</p><Button variant="ghost" className="mt-6" onClick={() => play(liveResult.id)}><Volume2/>Hear price again</Button></> : <><div className="mb-5 flex size-16 items-center justify-center rounded-full bg-accent text-primary"><Package size={28}/></div><h2 className="text-xl font-medium">{busy ? 'One moment…' : searched ? 'No matching product' : 'Ready when you are'}</h2><p className="mt-3 max-w-64 text-sm leading-relaxed text-muted-foreground">{searched ? 'Try another product name.' : 'Your next price check will appear here.'}</p></>}</div><div className="flex items-center justify-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground"><ShieldIcon/>Prices from your shop catalog</div></section>
    </div>
    {error && <p role="alert" className="mt-5 rounded-md border border-destructive/25 p-4 text-sm text-destructive">{error}</p>}
    <section className="mt-12 border-t border-border pt-7"><div className="mb-5 flex items-center justify-between"><h2 className="text-base font-semibold">{history.length ? 'Recent checks' : 'On the shelf'}</h2><span className="text-xs text-muted-foreground">{history.length ? 'This session' : 'From your catalog'}</span></div><div className="grid gap-3 sm:grid-cols-3">{(history.length ? history.flatMap(id => products.filter(p => p.id === id)) : products.slice(0,3)).map((p,i) => <Button key={p.id} variant="outline" disabled={busy || recording} className="h-auto justify-between whitespace-normal p-4 text-left" onClick={() => search(p.name)}><span className="flex min-w-0 items-center gap-3"><span className={`shelf-icon shelf-${i} flex size-10 shrink-0 items-center justify-center rounded-md`}><Package size={20}/></span><span className="min-w-0"><span className="block text-sm font-medium">{p.name}</span><span className="mt-1 block text-xs text-muted-foreground">₹{p.price}</span></span></span><ArrowUpRight className="shrink-0 text-muted-foreground"/></Button>)}</div></section>
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground"><span>Made for the everyday shopkeeper.</span><span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary"/>Smart matching with Gemini</span></footer>
  </main></div>;
}
function ShieldIcon(){return <Check className="size-3 text-primary"/>;}
