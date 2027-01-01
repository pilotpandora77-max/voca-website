'use client';
import { useState, useEffect, useRef } from 'react';

function norm(s) { return (s || '').trim().toLowerCase(); }
// "/" тусгаарлагдсан олон хариулт зөвшөөрнө (жиш: "was/were") — аппын
// IrregularVerbsDrillScreen.js-ийн matches()-тэй ижил логик.
function matches(typed, answer) {
  const t = norm(typed);
  if (!t) return false;
  const options = norm(answer).split('/').map(x => x.trim());
  return options.includes(t);
}
function speak(t) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

const DURATION = 60; // "Хурдны тест" (timed=true) горимд ашиглана

// "Yг нөхөх" / "Хурдны тест" — Past Simple, Past Participle хоёрыг тус тусад
// нь бичүүлж шалгана. timed=true үед 60 секунд дуустал автоматаар дуусгана.
export default function FormsTest({ questions, onDone, formType = 'both', timed = false }) {
  const [idx, setIdx] = useState(0);
  const [past, setPast] = useState('');
  const [part, setPart] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState([]);
  const [time, setTime] = useState(DURATION);
  const timerRef = useRef(null);
  const doneRef = useRef(false);
  const resultsRef = useRef([]);

  const word = questions[idx];
  useEffect(() => { if (word) speak(word.word); }, [word?.id]);

  useEffect(() => {
    if (!timed) return;
    timerRef.current = setInterval(() => setTime(t => {
      if (t <= 1) {
        clearInterval(timerRef.current);
        if (!doneRef.current) { doneRef.current = true; onDone(resultsRef.current); }
        return 0;
      }
      return t - 1;
    }), 1000);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timed]);

  if (!word) return null;

  const needPast = formType !== 'participle';
  const needPart = formType !== 'past';
  const pastOk = !needPast || matches(past, word.pastSimple);
  const partOk = !needPart || matches(part, word.pastParticiple);
  const canCheck = (!needPast || past.trim()) && (!needPart || part.trim());

  function check() { if (!canCheck || revealed) return; setRevealed(true); }
  function next() {
    const nextResults = [...results, { wordId: word.id, pastOk: needPast ? pastOk : true, partOk: needPart ? partOk : true }];
    resultsRef.current = nextResults;
    setPast(''); setPart(''); setRevealed(false);
    if (idx + 1 >= questions.length) { doneRef.current = true; clearInterval(timerRef.current); onDone(nextResults); return; }
    setResults(nextResults); setIdx(i => i + 1);
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)' }}>{idx + 1}/{questions.length}</span>
        {timed && <span style={{ fontSize: 13, fontWeight: 900, color: time <= 10 ? '#EF4444' : 'var(--purple)' }}>⏱ {time}s</span>}
      </div>
      <div className="card" style={{ textAlign: 'center', padding: '32px 20px' }}>
        <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--text)' }}>{word.word}</div>
        <button onClick={() => speak(word.word)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--purple)', marginTop: 6 }}>🔊</button>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
          {needPast && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>PAST SIMPLE</div>
              <input value={past} onChange={e => setPast(e.target.value)} disabled={revealed} autoCapitalize="off"
                style={{ width: 150, padding: '10px 12px', borderRadius: 10, border: `2px solid ${revealed ? (pastOk ? '#16A34A' : '#EF4444') : 'var(--border)'}`, fontSize: 15, textAlign: 'center', fontFamily: 'inherit' }} />
              {revealed && !pastOk && <div style={{ fontSize: 11.5, color: '#EF4444', marginTop: 4 }}>{word.pastSimple}</div>}
            </div>
          )}
          {needPart && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>PARTICIPLE</div>
              <input value={part} onChange={e => setPart(e.target.value)} disabled={revealed} autoCapitalize="off"
                style={{ width: 150, padding: '10px 12px', borderRadius: 10, border: `2px solid ${revealed ? (partOk ? '#16A34A' : '#EF4444') : 'var(--border)'}`, fontSize: 15, textAlign: 'center', fontFamily: 'inherit' }} />
              {revealed && !partOk && <div style={{ fontSize: 11.5, color: '#EF4444', marginTop: 4 }}>{word.pastParticiple}</div>}
            </div>
          )}
        </div>
      </div>
      {!revealed ? (
        <button onClick={check} disabled={!canCheck} className="btn btn-purple" style={{ width: '100%', marginTop: 20, padding: '13px 0', opacity: canCheck ? 1 : 0.5 }}>Шалгах</button>
      ) : (
        <button onClick={next} className="btn btn-purple" style={{ width: '100%', marginTop: 20, padding: '13px 0' }}>
          {idx + 1 >= questions.length ? 'Дүн' : 'Дараах →'}
        </button>
      )}
    </div>
  );
}
