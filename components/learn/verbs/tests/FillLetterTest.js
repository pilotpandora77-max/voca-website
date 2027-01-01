'use client';
import { useState, useEffect } from 'react';

function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// "Дутуу үсэг" тест — аппын VocabPracticeScreen.js-ийн FillBlank letter-tile
// механикийг вэб рүү шилжүүлсэн хувилбар: зөвхөн монгол утгыг харуулаад, бүх
// үсгийг банкнаас сонгуулан угсаруулна (жишээ өгүүлбэр шаардахгүй).
export default function FillLetterTest({ questions, onDone }) {
  const [idx, setIdx] = useState(0);
  const [bank, setBank] = useState([]);
  const [filled, setFilled] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState([]);

  const word = questions[idx];
  const target = (word?.word || '').toLowerCase();
  const chars = target.split('');
  const blankChars = chars.filter(ch => ch.trim() !== '');

  useEffect(() => {
    if (!word) return;
    const pool = new Set();
    questions.forEach(w => {
      if (w.id === word.id) return;
      (w.word || '').toLowerCase().split('').forEach(ch => { if (ch.trim()) pool.add(ch); });
    });
    blankChars.forEach(ch => pool.delete(ch));
    const decoys = shuffle([...pool]).slice(0, 3);
    setBank(shuffle([...blankChars, ...decoys]).map((ch, i) => ({ char: ch, id: i, used: false })));
    setFilled([]); setRevealed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word?.id]);

  if (!word) return null;
  const correct = filled.length === blankChars.length && filled.map(f => f.char).join('') === blankChars.join('');

  function tapBank(i) {
    if (revealed || filled.length >= blankChars.length || bank[i].used) return;
    setFilled(f => [...f, { char: bank[i].char, bankIdx: i }]);
    setBank(b => b.map((t, j) => (j === i ? { ...t, used: true } : t)));
  }
  function tapLast() {
    if (revealed || filled.length === 0) return;
    const last = filled[filled.length - 1];
    setBank(b => b.map((t, j) => (j === last.bankIdx ? { ...t, used: false } : t)));
    setFilled(f => f.slice(0, -1));
  }
  function check() {
    if (revealed || filled.length < blankChars.length) return;
    setRevealed(true);
  }
  function next() {
    const nextResults = [...results, { wordId: word.id, pastOk: correct, partOk: correct }];
    if (idx + 1 >= questions.length) { onDone(nextResults); return; }
    setResults(nextResults); setIdx(i => i + 1);
  }

  let bi = 0;
  const slotEls = chars.map((ch, i) => {
    if (!ch.trim()) return <span key={'sp' + i} style={{ width: 14, display: 'inline-block' }} />;
    const myIdx = bi++;
    const slot = filled[myIdx];
    const isLast = myIdx === filled.length - 1;
    return (
      <button key={'b' + i} disabled={revealed || !slot || !isLast} onClick={tapLast} style={{
        width: 34, height: 40, borderRadius: 8, fontFamily: 'inherit',
        border: `2px ${slot ? 'solid' : 'dashed'} ${revealed ? (correct ? '#16A34A' : '#EF4444') : (slot ? 'var(--purple)' : 'var(--border)')}`,
        background: revealed ? (correct ? '#F0FDF4' : '#FEF2F2') : (slot ? 'var(--purple-light)' : '#fff'),
        fontSize: 20, fontWeight: 900, color: 'var(--text)', cursor: (!revealed && slot && isLast) ? 'pointer' : 'default',
      }}>{slot ? slot.char : ''}</button>
    );
  });

  return (
    <div>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 12 }}>{idx + 1}/{questions.length}</div>
      <div className="card" style={{ textAlign: 'center', padding: '30px 20px' }}>
        <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--text)' }}>{word.mn}</div>
        <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>Энэ үгийг зөв үсгээр угсарч бич:</div>
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 6, marginTop: 20 }}>{slotEls}</div>
        {revealed && (
          <div style={{ fontSize: 14, color: 'var(--muted)', marginTop: 14 }}>
            /{word.ipa}/{!correct && <span style={{ color: '#EF4444', fontWeight: 700 }}> · Зөв: {target}</span>}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
        {bank.map((t, i) => (
          <button key={i} disabled={t.used || revealed} onClick={() => tapBank(i)} style={{
            width: 44, height: 44, borderRadius: 12, border: '1.5px solid var(--border)', background: '#fff',
            fontSize: 18, fontWeight: 900, color: 'var(--text)', opacity: t.used ? 0.25 : 1,
            cursor: t.used || revealed ? 'default' : 'pointer', fontFamily: 'inherit',
          }}>{t.char}</button>
        ))}
      </div>
      {!revealed ? (
        <button onClick={check} disabled={filled.length < blankChars.length} className="btn btn-purple"
          style={{ width: '100%', marginTop: 20, padding: '13px 0', opacity: filled.length < blankChars.length ? 0.5 : 1 }}>Шалгах</button>
      ) : (
        <button onClick={next} className="btn btn-purple" style={{ width: '100%', marginTop: 20, padding: '13px 0' }}>
          {idx + 1 >= questions.length ? 'Дүн' : 'Дараах →'}
        </button>
      )}
    </div>
  );
}
