'use client';
import { useState, useEffect, useMemo } from 'react';
import { pushLegacy } from '@/lib/userdata';
import { verbStatus } from '@/lib/verbProgress';
import FilterPanel from './FilterPanel';

function speak(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

export default function WordsTab({ words, progress, lang, catId, onOpen }) {
  const [search, setSearch] = useState('');
  const [view, setView] = useState('list'); // list | grid
  const [filter, setFilter] = useState({ status: 'Бүгд', level: 'Бүгд', sort: 'az' });
  const [favs, setFavs] = useState([]);

  useEffect(() => {
    try { setFavs(JSON.parse(localStorage.getItem('voca_learn_fav') || '[]')); } catch {}
  }, []);

  function toggleFav(wid) {
    const key = `${lang}:${catId}:${wid}`;
    const nx = favs.includes(key) ? favs.filter(x => x !== key) : [...favs, key];
    pushLegacy('voca_learn_fav', 'saved', nx);
    setFavs(nx);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = words.filter(w => {
      if (q && !w.word.toLowerCase().includes(q) && !w.mn.toLowerCase().includes(q)) return false;
      if (filter.status !== 'Бүгд') {
        const want = filter.status === 'Мэддэг' ? 'known' : filter.status === 'Сурч байгаа' ? 'review' : 'new';
        if (verbStatus(progress[w.id]) !== want) return false;
      }
      if (filter.level !== 'Бүгд' && w.level !== filter.level) return false;
      return true;
    });
    list.sort((a, b) => filter.sort === 'za' ? b.word.localeCompare(a.word) : a.word.localeCompare(b.word));
    return list;
  }, [words, progress, search, filter]);

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}>🔍</span>
          <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Үг хайх..." style={{ paddingLeft: 42, background: '#fff', width: '100%' }} />
        </div>
        <FilterPanel filter={filter} setFilter={setFilter} resultCount={filtered.length} />
        <div style={{ display: 'flex', border: '1.5px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
          {[['list', '☰'], ['grid', '▦']].map(([v, ic]) => (
            <button key={v} onClick={() => setView(v)} style={{
              width: 38, height: 38, border: 'none', cursor: 'pointer', fontSize: 15,
              background: view === v ? 'var(--purple-light)' : '#fff', color: view === v ? 'var(--purple)' : 'var(--muted)',
            }}>{ic}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>🔍</div>
          <p style={{ color: 'var(--muted)' }}>Үг олдсонгүй.</p>
        </div>
      ) : view === 'grid' ? (
        <div className="responsive-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
          {filtered.map(w => <GridCard key={w.id} word={w} status={verbStatus(progress[w.id])} fav={favs.includes(`${lang}:${catId}:${w.id}`)} onOpen={() => onOpen(w)} onFav={() => toggleFav(w.id)} />)}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((w, i) => <ListRow key={w.id} word={w} idx={i} status={verbStatus(progress[w.id])} fav={favs.includes(`${lang}:${catId}:${w.id}`)} onOpen={() => onOpen(w)} onFav={() => toggleFav(w.id)} />)}
        </div>
      )}
    </div>
  );
}

const STATUS_COLOR = { new: 'var(--border)', review: '#F59E0B', known: '#16A34A' };

function ListRow({ word, idx, status, fav, onOpen, onFav }) {
  return (
    <div className="card" style={{ padding: '14px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14 }} onClick={onOpen}>
      <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--purple-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{word.emoji || '🔤'}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 900, fontSize: 16, color: 'var(--text)' }}>{word.word}</span>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>/{word.ipa}/</span>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: STATUS_COLOR[status], flexShrink: 0 }} />
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-sub)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {word.mn}{word.examples?.[0] ? ` · ${word.examples[0].en}` : ''}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 18, flexShrink: 0 }} className="responsive-cards">
        <div style={{ textAlign: 'center', minWidth: 64 }}>
          <div style={{ fontSize: 9.5, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Past Simple</div>
          <div style={{ fontSize: 13.5, color: 'var(--text)', fontWeight: 800 }}>{word.pastSimple}</div>
        </div>
        <div style={{ textAlign: 'center', minWidth: 64 }}>
          <div style={{ fontSize: 9.5, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Participle</div>
          <div style={{ fontSize: 13.5, color: 'var(--text)', fontWeight: 800 }}>{word.pastParticiple}</div>
        </div>
      </div>
      <button onClick={e => { e.stopPropagation(); speak(word.word); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--purple)' }}>🔊</button>
      <button onClick={e => { e.stopPropagation(); onFav(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: fav ? '#F59E0B' : 'var(--border)' }}>{fav ? '⭐' : '☆'}</button>
    </div>
  );
}

function GridCard({ word, status, fav, onOpen, onFav }) {
  return (
    <div className="card" style={{ padding: 16, cursor: 'pointer' }} onClick={onOpen}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: STATUS_COLOR[status], marginTop: 5 }} />
        <button onClick={e => { e.stopPropagation(); onFav(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: fav ? '#F59E0B' : 'var(--border)' }}>{fav ? '⭐' : '☆'}</button>
      </div>
      <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--text)', marginTop: 6 }}>{word.word}</div>
      <div style={{ fontSize: 12, color: 'var(--muted)' }}>/{word.ipa}/</div>
      <div style={{ fontSize: 12.5, color: 'var(--text-sub)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{word.mn}</div>
      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <div style={{ flex: 1, fontSize: 11.5, fontWeight: 800, color: 'var(--purple)' }}>{word.pastSimple}</div>
        <div style={{ flex: 1, fontSize: 11.5, fontWeight: 800, color: 'var(--purple)' }}>{word.pastParticiple}</div>
      </div>
    </div>
  );
}
