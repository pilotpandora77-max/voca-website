'use client';
import { useState, useEffect } from 'react';

function speak(t) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.85;
  window.speechSynthesis.speak(u);
}
function norm(s) { return (s || '').trim().toLowerCase(); }

// "Сонсгол" тест — үг дуудлагаар нь сонсоод бичиж таана (үндсэн хэлбэрийг шалгана).
export default function ListenTest({ questions, onDone }) {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState([]);

  const word = questions[idx];
  useEffect(() => { if (word) speak(word.word); }, [word?.id]);
  if (!word) return null;

  const correct = norm(typed) === norm(word.word);

  function check() { if (!typed.trim() || revealed) return; setRevealed(true); }
  function next() {
    const nextResults = [...results, { wordId: word.id, pastOk: correct, partOk: correct }];
    setTyped(''); setRevealed(false);
    if (idx + 1 >= questions.length) { onDone(nextResults); return; }
    setResults(nextResults); setIdx(i => i + 1);
  }

  return (
    <div>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 12 }}>{idx + 1}/{questions.length}</div>
      <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 700, marginBottom: 16 }}>Сонсоод бичнэ үү</div>
        <button onClick={() => speak(word.word)} style={{ width: 64, height: 64, borderRadius: '50%', border: 'none', background: 'var(--purple)', color: '#fff', fontSize: 26, cursor: 'pointer' }}>🔊</button>
        <div>
          <input value={typed} onChange={e => setTyped(e.target.value)} disabled={revealed} placeholder="Хариултаа бич..." autoCapitalize="off"
            style={{
              marginTop: 20, width: '100%', maxWidth: 280, padding: '12px 16px', borderRadius: 12,
              border: `2px solid ${revealed ? (correct ? '#16A34A' : '#EF4444') : 'var(--border)'}`, fontSize: 16, textAlign: 'center', fontFamily: 'inherit',
            }} />
        </div>
        {revealed && !correct && <div style={{ color: '#EF4444', fontWeight: 700, fontSize: 13, marginTop: 10 }}>Зөв хариулт: {word.word}</div>}
      </div>
      {!revealed ? (
        <button onClick={check} disabled={!typed.trim()} className="btn btn-purple" style={{ width: '100%', marginTop: 20, padding: '13px 0', opacity: !typed.trim() ? 0.5 : 1 }}>Шалгах</button>
      ) : (
        <button onClick={next} className="btn btn-purple" style={{ width: '100%', marginTop: 20, padding: '13px 0' }}>
          {idx + 1 >= questions.length ? 'Дүн' : 'Дараах →'}
        </button>
      )}
    </div>
  );
}
