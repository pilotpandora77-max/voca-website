'use client';
import { useState } from 'react';
import { verbStatus } from '@/lib/verbProgress';
import FillLetterTest from './tests/FillLetterTest';
import FormsTest from './tests/FormsTest';
import ListenTest from './tests/ListenTest';

function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const TYPES = [
  { key: 'fillLetter', icon: '✍️', title: 'Дутуу үсэг', desc: 'Үгийг нөхөх' },
  { key: 'forms', icon: '🧠', title: 'Үг нөхөх', desc: 'Past / Participle' },
  { key: 'listen', icon: '🔊', title: 'Сонсгол', desc: 'Сонсоод бичих' },
  { key: 'speed', icon: '⚡', title: 'Хурдны тест', desc: 'Хугацаатай' },
];
const COUNTS = [10, 20, 30, 50];
const STATUS_OPTS = [['new', 'Сураагүй'], ['review', 'Сурч байгаа'], ['known', 'Мэддэг']];

// XP анхаарал: backend-ийн awardSocialXp нь зөвхөн үг mastery-д зориудаар
// хязгаарлагдсан (anti-abuse), тест дуусахад л зориулагдаагүй тул энд +XP
// нь зөвхөн сэдэлжүүлэх/харагдах тоолуур — бодит XP-д нэмэгддэггүй.
export default function TestTab({ words, progress, onAttempt }) {
  const [type, setType] = useState(null);
  const [phase, setPhase] = useState('config');
  const [count, setCount] = useState(10);
  const [statusFilter, setStatusFilter] = useState({ new: true, review: true, known: false });
  const [formType, setFormType] = useState('both');
  const [questions, setQuestions] = useState([]);
  const [result, setResult] = useState(null);

  function eligibleWords() {
    return words.filter(w => statusFilter[verbStatus(progress[w.id])]);
  }

  function pickType(k) { setType(k); setPhase('config'); }

  function startTest() {
    const pool = shuffle(eligibleWords()).slice(0, Math.min(count, eligibleWords().length));
    setQuestions(pool);
    setPhase('running');
  }

  function finishTest(results) {
    results.forEach(r => onAttempt(r.wordId, r.pastOk, r.partOk));
    const correct = results.filter(r => r.pastOk && r.partOk).length;
    const wrong = results.filter(r => !(r.pastOk && r.partOk)).map(r => ({
      word: questions.find(q => q.id === r.wordId),
      pastWrong: !r.pastOk, partWrong: !r.partOk,
    }));
    setResult({ correct, total: results.length, wrong });
    setPhase('done');
  }

  function retryWrong() {
    setQuestions(result.wrong.map(w => w.word).filter(Boolean));
    setResult(null);
    setPhase('running');
  }

  // ── Type picker ──
  if (!type) {
    return (
      <div className="responsive-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
        {TYPES.map(t => (
          <button key={t.key} onClick={() => pickType(t.key)} className="card" style={{ textAlign: 'left', cursor: 'pointer', padding: 20, fontFamily: 'inherit' }}>
            <div style={{ fontSize: 26 }}>{t.icon}</div>
            <div style={{ fontWeight: 900, fontSize: 15, color: 'var(--text)', marginTop: 8 }}>{t.title}</div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{t.desc}</div>
          </button>
        ))}
      </div>
    );
  }

  const meta = TYPES.find(t => t.key === type);

  // ── Config ──
  if (phase === 'config') {
    const eligible = eligibleWords();
    return (
      <div className="card" style={{ padding: 24 }}>
        <button onClick={() => setType(null)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 13, marginBottom: 14, fontFamily: 'inherit' }}>← Буцах</button>
        <h3 style={{ fontWeight: 900, fontSize: 17, marginBottom: 16 }}>{meta.icon} {meta.title} — тохиргоо</h3>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', marginBottom: 8 }}>Үгийн тоо</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {COUNTS.map(c => (
              <button key={c} onClick={() => setCount(c)} style={{
                padding: '8px 16px', borderRadius: 10, border: `1.5px solid ${count === c ? 'var(--purple)' : 'var(--border)'}`,
                background: count === c ? 'var(--purple-light)' : '#fff', color: count === c ? 'var(--purple)' : 'var(--text-sub)',
                fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
              }}>{c}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', marginBottom: 8 }}>Төлөв</div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {STATUS_OPTS.map(([k, l]) => (
              <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--text-sub)', cursor: 'pointer' }}>
                <input type="checkbox" checked={statusFilter[k]} onChange={e => setStatusFilter(f => ({ ...f, [k]: e.target.checked }))} /> {l}
              </label>
            ))}
          </div>
        </div>

        {(type === 'forms' || type === 'speed') && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', marginBottom: 8 }}>Төрөл</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['past', 'Past Simple'], ['participle', 'Past Participle'], ['both', 'Хоёулаа']].map(([k, l]) => (
                <button key={k} onClick={() => setFormType(k)} style={{
                  padding: '8px 14px', borderRadius: 10, border: `1.5px solid ${formType === k ? 'var(--purple)' : 'var(--border)'}`,
                  background: formType === k ? 'var(--purple-light)' : '#fff', color: formType === k ? 'var(--purple)' : 'var(--text-sub)',
                  fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 12.5,
                }}>{l}</button>
              ))}
            </div>
          </div>
        )}

        <button onClick={startTest} disabled={eligible.length === 0} className="btn btn-purple" style={{ width: '100%', padding: '13px 0', opacity: eligible.length === 0 ? 0.5 : 1 }}>Тест эхлүүлэх</button>
        {eligible.length === 0 && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 8, textAlign: 'center' }}>Энэ шүүлтүүрт тохирох үг алга.</p>}
      </div>
    );
  }

  // ── Running ──
  if (phase === 'running') {
    if (type === 'fillLetter') return <FillLetterTest questions={questions} onDone={finishTest} />;
    if (type === 'listen') return <ListenTest questions={questions} onDone={finishTest} />;
    if (type === 'forms') return <FormsTest questions={questions} onDone={finishTest} formType={formType} />;
    if (type === 'speed') return <FormsTest questions={questions} onDone={finishTest} formType={formType} timed />;
  }

  // ── Results ──
  if (phase === 'done' && result) {
    const pct = result.total ? Math.round((result.correct / result.total) * 100) : 0;
    const xp = result.correct * 10;
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36 }}>
        <div style={{ fontSize: 44 }}>{pct >= 80 ? '🎉' : '💪'}</div>
        <h3 style={{ fontWeight: 900, fontSize: 22, marginTop: 8 }}>Тест дууслаа!</h3>
        <div style={{ fontSize: 34, fontWeight: 900, color: 'var(--purple)', marginTop: 10 }}>{result.correct} / {result.total}</div>
        <div style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>{pct}% зөв</div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 14, padding: '8px 16px', borderRadius: 100, background: '#FEF3C7', color: '#B45309', fontWeight: 800, fontSize: 13 }}>⚡ +{xp} XP</div>

        {result.wrong.length > 0 && (
          <div style={{ textAlign: 'left', marginTop: 26, paddingTop: 20, borderTop: '1.5px solid var(--border)' }}>
            <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 10 }}>Дахин давтах шаардлагатай</div>
            {result.wrong.map(({ word, pastWrong, partWrong }) => word && (
              <div key={word.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span>🔴</span>
                <span style={{ fontWeight: 800, color: 'var(--text)' }}>{word.word}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{[pastWrong && 'Past Simple', partWrong && 'Participle'].filter(Boolean).join(', ')}</span>
              </div>
            ))}
            <button onClick={retryWrong} className="btn btn-purple" style={{ width: '100%', marginTop: 14, padding: '11px 0' }}>Эдгээрийг давтах</button>
          </div>
        )}
        <button onClick={() => { setType(null); setResult(null); }} className="btn btn-ghost" style={{ width: '100%', marginTop: 12, padding: '11px 0' }}>Буцах</button>
      </div>
    );
  }

  return null;
}
