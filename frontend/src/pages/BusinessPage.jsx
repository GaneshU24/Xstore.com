import React from 'react';
import { Link } from 'react-router-dom';

export default function BusinessPage({
  eyebrow = 'XSTORE',
  title = 'Business page',
  summary = 'This section is available for the marketplace experience.',
  items = [],
  cta = null,
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 text-slate-100">
      <p className="text-xs font-black tracking-[0.3em] text-emerald-300">{eyebrow}</p>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-black md:text-5xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">{summary}</p>
        </div>
        {cta ? (
          <Link to={cta.to} className="inline-flex rounded-full bg-emerald-300 px-5 py-3 font-black text-slate-950">
            {cta.label}
          </Link>
        ) : null}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <article key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-slate-950/20">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">{item.kicker || 'XSTORE'}</p>
            <h2 className="mt-3 text-xl font-black">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
