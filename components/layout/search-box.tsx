"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Search } from "lucide-react";
import { cn, formatNaira } from "@/lib/utils";

type Suggestion = { name: string; slug: string; image: string; category: string; price: number | null };

/** Header search with live product-name suggestions while typing. Enter on a highlighted suggestion opens that product; otherwise it searches the shop. */
export function SearchBox({
  placeholder,
  className,
  inputClassName,
}: {
  placeholder: string;
  className?: string;
  inputClassName?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/products/suggest?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((d: { items: Suggestion[] }) => {
          setItems(d.items ?? []);
          setActive(-1);
        })
        .catch(() => {});
    }, 150);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setItems([]);
    router.push(href);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && items[active]) return go(`/product/${items[active].slug}`);
    if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };
  const show = open && items.length > 0;

  return (
    <form ref={wrap} onSubmit={submit} role="search" className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-4 top-5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        type="search"
        placeholder={placeholder}
        aria-label="Search products"
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className={inputClassName}
      />
      {show && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl bg-white p-1.5 text-left shadow-lift ring-1 ring-black/5 dark:bg-card"
        >
          {items.map((s, i) => (
            <li
              key={s.slug}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                go(`/product/${s.slug}`);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2", i === active && "bg-muted")}
            >
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cloud dark:bg-muted">
                <Image src={s.image} alt="" fill sizes="40px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{s.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{s.category}</span>
              </span>
              {s.price != null && <span className="shrink-0 text-sm font-semibold">{formatNaira(s.price)}</span>}
            </li>
          ))}
          <li
            role="option"
            aria-selected={false}
            onMouseDown={(e) => {
              e.preventDefault();
              go(`/shop?q=${encodeURIComponent(q.trim())}`);
            }}
            className="cursor-pointer rounded-xl px-2.5 py-2 text-sm text-electric hover:bg-muted"
          >
            See all results for “{q.trim()}”
          </li>
        </ul>
      )}
    </form>
  );
}
