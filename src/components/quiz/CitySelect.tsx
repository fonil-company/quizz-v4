import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { filterCities, findCity } from '@/lib/cities';
import { capitalizeWords } from '@/lib/utils';
import QuizInput from './QuizInput';

// Cidades por estado (fonte: IBGE), em public/cidades. Só baixa a lista do estado escolhido.
const cache = new Map<string, Promise<string[]>>();

function loadCities(uf: string): Promise<string[]> {
  let request = cache.get(uf);
  if (!request) {
    request = fetch(`/cidades/${uf}.json`).then(res => {
      if (!res.ok) throw new Error(`Cities ${uf}: ${res.status}`);
      return res.json() as Promise<string[]>;
    });
    request.catch(() => cache.delete(uf));
    cache.set(uf, request);
  }
  return request;
}

interface Props {
  uf: string;
  value: string;
  error?: string;
  onChange: (city: string) => void;
}

export default function CitySelect({ uf, value, error, onChange }: Props) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [loaded, setLoaded] = useState<{ uf: string; cities: string[] | null }>({ uf: '', cities: null });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!uf) return;
    let current = true;
    loadCities(uf).then(
      cities => { if (current) setLoaded({ uf, cities }); },
      () => { if (current) setLoaded({ uf, cities: null }); },
    );
    return () => { current = false; };
  }, [uf]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const ready = Boolean(uf) && loaded.uf === uf;

  // Se a lista não carregar, a pessoa ainda consegue digitar a cidade e enviar o cadastro.
  if (ready && !loaded.cities) {
    return (
      <QuizInput
        label="Cidade *"
        placeholder="Ex: Teresina"
        value={value}
        error={error}
        onChange={e => onChange(capitalizeWords(e.target.value))}
      />
    );
  }

  const cities = (ready && loaded.cities) || [];
  const options = open ? filterCities(cities, query) : [];

  const show = () => { setQuery(''); setActive(0); setOpen(true); };
  const pick = (city: string) => { onChange(city); setOpen(false); };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return show();
      const move = e.key === 'ArrowDown' ? 1 : -1;
      setActive(i => Math.max(0, Math.min(options.length - 1, i + move)));
    } else if (e.key === 'Enter' && open && options[active]) {
      e.preventDefault();
      pick(options[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  // Digitou o nome inteiro e saiu do campo sem tocar na lista: vale como escolha.
  const onBlur = () => {
    const typed = open && findCity(cities, query);
    if (typed) onChange(typed);
    setOpen(false);
  };

  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-3 block text-[0.9375rem] text-ink-2">Cidade *</label>
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && options[active] ? `${id}-${active}` : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete="off"
          disabled={!ready}
          placeholder={!uf ? 'Escolha o estado primeiro' : !ready ? 'Carregando cidades...' : (open && value) || 'Selecione a cidade'}
          value={open ? query : value}
          onFocus={show}
          onClick={() => { if (!open) show(); }}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          onChange={e => { setQuery(e.target.value); setActive(0); setOpen(true); }}
          className="field w-full rounded-2xl px-5 py-4 pr-11 text-base text-ink disabled:cursor-not-allowed disabled:opacity-60"
        />
        <ChevronDown size={20} className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-3 transition-transform ${open ? 'rotate-180' : ''}`} />
        {open && (
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label="Cidades"
            // Mantém o foco no campo enquanto a pessoa toca ou rola a lista.
            onMouseDown={e => e.preventDefault()}
            className="absolute inset-x-0 top-full z-30 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-2xl border border-line-strong bg-panel py-2 shadow-2xl"
          >
            {options.map((city, i) => (
              <li
                key={city}
                id={`${id}-${i}`}
                role="option"
                aria-selected={city === value}
                onClick={() => pick(city)}
                className={`cursor-pointer px-5 py-3 text-base hover:bg-green-dim ${i === active ? 'bg-green-dim' : ''} ${city === value ? 'text-green' : 'text-ink'}`}
              >
                {city}
              </li>
            ))}
            {!options.length && <li className="px-5 py-3 text-ink-3">Nenhuma cidade encontrada em {uf}.</li>}
          </ul>
        )}
      </div>
      {error && <p id={`${id}-error`} className="mt-2 text-error">{error}</p>}
    </div>
  );
}
