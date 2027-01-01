'use client';
import { useState, useEffect } from 'react';
import { pullLegacy } from '@/lib/userdata';

// app/learn/[cat]/page.js-ийн NotesTab-тай ижил зарчим — voca_word_notes
// key-ээр хадгалагдсан тэмдэглэлтэй үгсийг л жагсаана (засварлах нь WordDrawer-д байна).
export default function NotesTab({ words, lang, catId }) {
  const [notes, setNotes] = useState({});
  useEffect(() => {
    try { setNotes(JSON.parse(localStorage.getItem('voca_word_notes') || '{}')); } catch {}
    pullLegacy('voca_word_notes', 'notes').then(d => { if (d) setNotes(d); });
  }, []);

  const entries = words.map(w => ({ w, note: notes[`${lang}:${catId}:${w.id}`] })).filter(e => e.note);

  if (entries.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 30 }}>
        <div style={{ fontSize: 40, marginBottom: 10 }}>📝</div>
        <p style={{ color: 'var(--muted)' }}>Одоогоор тэмдэглэл алга. Үг дээр дараад тэмдэглэл нэмээрэй.</p>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {entries.map(({ w, note }) => (
        <div key={w.id} className="card" style={{ padding: '14px 16px' }}>
          <div style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>{w.word} <span style={{ color: 'var(--muted)', fontWeight: 600 }}>· {w.mn}</span></div>
          <div style={{ fontSize: 13.5, color: 'var(--text-sub)', lineHeight: 1.5 }}>{note}</div>
        </div>
      ))}
    </div>
  );
}
