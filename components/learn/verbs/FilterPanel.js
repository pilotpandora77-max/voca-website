'use client';
import { useState } from 'react';

const STATUS_OPTIONS = ['Бүгд', 'Мэддэг', 'Сурч байгаа', 'Сураагүй'];
const LEVEL_OPTIONS = ['Бүгд', 'A1', 'A2', 'B1', 'B2', 'C1'];
const SORT_OPTIONS = [
  { key: 'az', label: 'A → Z' },
  { key: 'za', label: 'Z → A' },
];

function Group({ title, options, value, onChange }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {options.map(opt => {
          const key = typeof opt === 'string' ? opt : opt.key;
          const label = typeof opt === 'string' ? opt : opt.label;
          const active = value === key;
          return (
            <button key={key} type="button" onClick={() => onChange(key)} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '7px 8px', borderRadius: 8, border: 'none',
              background: active ? 'var(--purple-light)' : 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
            }}>
              <span style={{
                width: 15, height: 15, borderRadius: '50%', border: `2px solid ${active ? 'var(--purple)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                {active && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--purple)' }} />}
              </span>
              <span style={{ fontSize: 13, fontWeight: active ? 800 : 600, color: active ? 'var(--purple)' : 'var(--text-sub)' }}>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// "Шүүлтүүр" товч дарахад доор нь ил гарч ирдэг anchored dropdown панель —
// энэ codebase-д generic Dropdown/Popover component байхгүй тул AddWordModal-ийн
// overlay-card маягийг position:absolute болгож зассан bespoke хувилбар.
export default function FilterPanel({ filter, setFilter, resultCount }) {
  const [open, setOpen] = useState(false);
  const active = filter.status !== 'Бүгд' || filter.level !== 'Бүгд';

  return (
    <div style={{ position: 'relative' }}>
      <button type="button" onClick={() => setOpen(o => !o)} style={{
        display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', borderRadius: 12,
        border: `1.5px solid ${active ? 'var(--purple)' : 'var(--border)'}`,
        background: active ? 'var(--purple-light)' : '#fff', color: active ? 'var(--purple)' : 'var(--text)',
        fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
      }}>
        ⚙️ Шүүлтүүр {active && <span style={{ fontSize: 10, fontWeight: 900 }}>●</span>}
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 60 }} />
          <div className="card" style={{
            position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 220, zIndex: 61,
            padding: 16, boxShadow: '0 12px 32px rgba(0,0,0,0.14)',
          }}>
            <Group title="Төлөв" options={STATUS_OPTIONS} value={filter.status} onChange={v => setFilter(f => ({ ...f, status: v }))} />
            <Group title="Түвшин" options={LEVEL_OPTIONS} value={filter.level} onChange={v => setFilter(f => ({ ...f, level: v }))} />
            <Group title="Үсгийн дараалал" options={SORT_OPTIONS} value={filter.sort} onChange={v => setFilter(f => ({ ...f, sort: v }))} />
            <button onClick={() => setOpen(false)} className="btn btn-purple" style={{ width: '100%', padding: '9px 0', fontSize: 13, marginTop: 4 }}>
              Хэрэгжүүлэх ({resultCount})
            </button>
          </div>
        </>
      )}
    </div>
  );
}
