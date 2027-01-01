'use client';
import { useState, useEffect } from 'react';
import { verbStatus } from '@/lib/verbProgress';

function speak(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

const RATINGS = [
  { key: 'hard', label: 'Хэцүү', emoji: '😣', bg: '#FEF2F2', bd: '#FCA5A5', c: '#DC2626' },
  { key: 'good', label: 'Дунд', emoji: '😐', bg: '#FEFCE8', bd: '#FDE68A', c: '#CA8A04' },
  { key: 'easy', label: 'Амархан', emoji: '😊', bg: '#F0FDF4', bd: '#86EFAC', c: '#16A34A' },
];

// Spaced-repetition-тэй flashcard урсгал: үг → Хариуг харах → Хэцүү/Дунд/Амархан
// (rating бүр lib/verbProgress.js-ийн recordRating-аар mastery ладдерийг ахиулна/сэргээнэ).
export default function LearnTab({ words, progress, onRate, jumpSignal }) {
  const [started, setStarted] = useState(false);
  const [session, setSession] = useState([]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const newWords = words.filter(w => verbStatus(progress[w.id]) === 'new');
  const reviewWords = words.filter(w => verbStatus(progress[w.id]) === 'review');
  const dueCount = newWords.length + reviewWords.length;
  const etaMin = Math.max(1, Math.round(dueCount * 0.4));

  function begin() {
    setSession([...reviewWords, ...newWords]);
    setIdx(0); setRevealed(false); setStarted(true);
  }

  // "🎮 Тоглоомоор сурах" товч дарахад толгой хуудаснаас дуудагдана.
  useEffect(() => { if (jumpSignal) begin(); }, [jumpSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = session[idx];
  useEffect(() => { if (cur) speak(cur.word); }, [cur?.id]);

  function rate(key) {
    onRate(cur.id, key);
    if (idx + 1 >= session.length) { setStarted(false); setSession([]); }
    else { setIdx(i => i + 1); setRevealed(false); }
  }

  if (!started) {
    if (dueCount === 0) {
      return (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>🎉</div>
          <p style={{ color: 'var(--muted)' }}>Өнөөдөр сурах үг алга — бүгдийг давтсан байна!</p>
        </div>
      );
    }
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--muted)', marginBottom: 6 }}>Өнөөдөр сурах</div>
        <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--text)' }}>{dueCount} үг</div>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 16 }}>
          <div><div style={{ fontWeight: 900, color: 'var(--purple)' }}>{newWords.length}</div><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>Шинэ</div></div>
          <div><div style={{ fontWeight: 900, color: '#F59E0B' }}>{reviewWords.length}</div><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>Давтах</div></div>
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 10 }}>Ойролцоогоор {etaMin} минут</div>
        <button onClick={begin} className="btn btn-purple" style={{ marginTop: 20, padding: '12px 28px' }}>Эхлэх →</button>
      </div>
    );
  }
  if (!cur) return null;

  return (
    <div>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 10 }}>{idx + 1}/{session.length}</div>
      <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: 'var(--text)' }}>{cur.word}</div>
        <div style={{ fontSize: 15, color: 'var(--muted)', marginTop: 4 }}>/{cur.ipa}/</div>
        <button onClick={() => speak(cur.word)} style={{ marginTop: 14, background: 'var(--purple)', border: 'none', borderRadius: '50%', width: 44, height: 44, cursor: 'pointer', fontSize: 18, color: '#fff' }}>🔊</button>

        {revealed && (
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1.5px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
              <div>
                <div style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Past Simple</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--purple)' }}>{cur.pastSimple}</div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Participle</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--purple)' }}>{cur.pastParticiple}</div>
              </div>
            </div>
            <div style={{ fontSize: 16, color: 'var(--text)', marginTop: 12, fontWeight: 700 }}>{cur.mn}</div>
          </div>
        )}
      </div>

      {!revealed ? (
        <button onClick={() => setRevealed(true)} className="btn btn-purple" style={{ width: '100%', marginTop: 16, padding: '13px 0' }}>Хариуг харах →</button>
      ) : (
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          {RATINGS.map(r => (
            <button key={r.key} onClick={() => rate(r.key)} style={{
              flex: 1, padding: '14px', borderRadius: 14, border: `2px solid ${r.bd}`, background: r.bg, cursor: 'pointer', fontFamily: 'inherit',
            }}>
              <div style={{ fontSize: 20 }}>{r.emoji}</div>
              <div style={{ fontSize: 13, fontWeight: 900, color: r.c, marginTop: 4 }}>{r.label}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
