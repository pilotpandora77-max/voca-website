'use client';
import { hardestWords } from '@/lib/verbProgress';

// Баруун талын "Ахицын тойм" (ring + 3 тоо) + "Хамгийн хэцүү 5 үг"
// (verbProgress-ийн Past/Participle нийлбэр нарийвчлалаас автоматаар гарна).
function Ring({ pct }) {
  const r = 42, c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto' }}>
      <svg width="100" height="100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--bg-alt)" strokeWidth="9" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--purple)" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
          transform="rotate(-90 50 50)" style={{ transition: 'stroke-dashoffset 0.6s' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 20, fontWeight: 900, color: 'var(--text)' }}>{pct}%</span>
      </div>
    </div>
  );
}

export default function Sidebar({ words, progress, counts, total, pct, onLearn }) {
  const hardest = hardestWords(progress, words, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 20 }}>
      <div className="card">
        <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text)', marginBottom: 16, textAlign: 'center' }}>АХИЦЫН ТОЙМ</div>
        <Ring pct={pct} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 18 }}>
          {[['#16A34A', 'Мэддэг', counts.known], ['#F59E0B', 'Сурч байгаа', counts.review], ['var(--border)', 'Сураагүй', counts.new]].map(([c, l, v]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, flexShrink: 0 }} />
              <span style={{ flex: 1, color: 'var(--text-sub)', fontWeight: 600 }}>{l}</span>
              <span style={{ fontWeight: 900, color: 'var(--text)' }}>{v}</span>
            </div>
          ))}
        </div>
        <button onClick={onLearn} className="btn btn-purple" style={{ width: '100%', marginTop: 16, padding: '10px 0' }}>Сурах</button>
      </div>

      <div className="card">
        <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text)', marginBottom: 14 }}>Хамгийн хэцүү 5 үг</div>
        {hardest.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 30, marginBottom: 8 }}>📊</div>
            <p style={{ color: 'var(--muted)', fontSize: 12.5 }}>Одоогоор мэдээлэл байхгүй</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hardest.map(({ word, acc }, i) => (
              <div key={word.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--muted)', fontWeight: 700, width: 14 }}>{i + 1}.</span>
                <span style={{ flex: 1, fontWeight: 800, color: 'var(--text)' }}>{word.word}</span>
                <span style={{ fontWeight: 700, color: '#EF4444' }}>{Math.round(acc * 100)}% ❌</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
