'use client';
import { useState, useEffect } from 'react';
import { pushLegacy } from '@/lib/userdata';
import { verbStatus } from '@/lib/verbProgress';

const STATUS_LABEL = { new: ['Сураагүй', 'var(--muted)'], review: ['Сурч байгаа', '#F59E0B'], known: ['Мэддэг', '#16A34A'] };

function speak(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

// Үгийн жагсаалт дээр дарахад баруунаас гарч ирэх дэлгэрэнгүй панель —
// components/friends/ProfileDrawer.js-тэй ижил бүтэц (backdrop + slide-in panel).
export default function WordDrawer({ word, lang, catId, progress, onClose, onPractice }) {
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    if (!word) return;
    try {
      const notes = JSON.parse(localStorage.getItem('voca_word_notes') || '{}');
      const n = notes[`${lang}:${catId}:${word.id}`] || '';
      setNote(n); setSaved(n);
    } catch {}
    speak(word.word);
  }, [word?.id, lang, catId]);

  if (!word) return null;

  function saveNote() {
    try {
      const notes = JSON.parse(localStorage.getItem('voca_word_notes') || '{}');
      notes[`${lang}:${catId}:${word.id}`] = note;
      pushLegacy('voca_word_notes', 'notes', notes);
      setSaved(note);
    } catch {}
  }

  const st = verbStatus(progress);
  const [stLabel, stColor] = STATUS_LABEL[st];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(15,10,30,0.35)' }} />
      <div style={{
        position: 'relative', width: 400, maxWidth: '92vw', height: '100%', background: '#fff',
        boxShadow: '-8px 0 30px rgba(0,0,0,0.15)', padding: 24, overflowY: 'auto',
      }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: 'var(--muted)', float: 'right' }}>×</button>

        <div style={{ fontSize: 34, fontWeight: 900, color: 'var(--text)', marginTop: 6 }}>{word.word}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <span style={{ color: 'var(--muted)', fontSize: 14 }}>/{word.ipa}/</span>
          <button onClick={() => speak(word.word)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 17, color: 'var(--purple)' }}>🔊 Сонсох</button>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 10, fontSize: 12, fontWeight: 800, color: stColor }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: stColor, display: 'inline-block' }} /> {stLabel}
        </span>

        <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
          <div style={{ flex: 1, padding: '10px 14px', borderRadius: 10, background: 'var(--bg-alt)' }}>
            <div style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Past Simple</div>
            <div style={{ fontSize: 16, color: 'var(--text)', fontWeight: 800 }}>{word.pastSimple}</div>
          </div>
          <div style={{ flex: 1, padding: '10px 14px', borderRadius: 10, background: 'var(--bg-alt)' }}>
            <div style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Past Participle</div>
            <div style={{ fontSize: 16, color: 'var(--text)', fontWeight: 800 }}>{word.pastParticiple}</div>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 4 }}>Монгол утга</div>
          <div style={{ fontSize: 16, color: 'var(--text)', fontWeight: 700 }}>{word.mn}</div>
        </div>

        {word.examples?.[0] && (
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 6 }}>Жишээ</div>
            <div style={{ padding: '12px 14px', background: 'var(--bg-alt)', borderRadius: 10 }}>
              <div style={{ fontSize: 14, color: 'var(--text)', fontWeight: 600 }}>{word.examples[0].en}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>{word.examples[0].mn}</div>
            </div>
          </div>
        )}

        {word.level && (
          <div style={{ marginTop: 14 }}>
            <span className="tag tag-blue">{word.level}</span>
          </div>
        )}

        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase' }}>Тэмдэглэл</div>
            {note !== saved && <button onClick={saveNote} className="btn btn-purple" style={{ padding: '5px 12px', fontSize: 11.5 }}>Хадгалах</button>}
          </div>
          <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Энэ үгийн талаар тэмдэглэл бичнэ үү..." style={{ width: '100%', resize: 'vertical' }} />
        </div>

        <button onClick={onPractice} className="btn btn-purple" style={{ width: '100%', marginTop: 22, padding: '12px 0' }}>🔁 Одоо давтах</button>
      </div>
    </div>
  );
}
