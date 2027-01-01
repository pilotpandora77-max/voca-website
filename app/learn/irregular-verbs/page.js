'use client';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/LangContext';
import api from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import { findCategory } from '@/lib/courses';
import { loadVerbProgress, saveVerbProgress, verbStatus, recordAttempt, recordRating } from '@/lib/verbProgress';
import WordsTab from '@/components/learn/verbs/WordsTab';
import LearnTab from '@/components/learn/verbs/LearnTab';
import TestTab from '@/components/learn/verbs/TestTab';
import NotesTab from '@/components/learn/verbs/NotesTab';
import WordDrawer from '@/components/learn/verbs/WordDrawer';
import Sidebar from '@/components/learn/verbs/Sidebar';

const CAT_ID = 'irregular-verbs';
const TABS = ['Үг', 'Сургах', 'Тест хийх', 'Тэмдэглэл'];

// "Дүрмийн бус үйл үг" зориулсан бүрэн ажиллах систем — /learn/[cat] dynamic
// route-оос энэ static route давуу эрхтэй тул /learn/irregular-verbs үргэлж
// эндхи хуудсыг ачаална (app/learn/[cat]/page.js-ийн verb-conditional-ийг
// цэвэрлэсэн, тэдгээр нь энд бүрэн хэрэгжсэн).
export default function IrregularVerbsPage() {
  const { user, loading: authLoad } = useAuth();
  const { lang } = useLang();
  const router = useRouter();

  const [streak, setStreak] = useState(0);
  const [tab, setTab] = useState('Үг');
  const [progress, setProgress] = useState({});
  const [drawerWord, setDrawerWord] = useState(null);
  const [learnJump, setLearnJump] = useState(0);

  const category = useMemo(() => findCategory(lang, CAT_ID), [lang]);
  const words = category?.words || [];

  useEffect(() => {
    if (!authLoad && !user) router.push('/login');
    if (!authLoad && user) api.get('/api/streak').then(r => setStreak(r.data.streak || 0)).catch(() => {});
  }, [authLoad, user]);

  useEffect(() => {
    loadVerbProgress().then(p => setProgress(p || {}));
  }, []);

  function persist(next) {
    setProgress({ ...next });
    saveVerbProgress(next);
  }

  function jumpToLearn() { setTab('Сургах'); setLearnJump(j => j + 1); }

  if (authLoad) return null;

  if (words.length === 0) {
    return (
      <div style={{ paddingBottom: 90 }}>
        <PageHeader title="Дүрмийн бус үйл үг" subtitle="Энэ ангилал зөвхөн англи хэлний курст байдаг." streak={streak} />
        <div style={{ padding: '0 28px' }}>
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>🔄</div>
            <h3 style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>Англи хэлний курс сонгоно уу</h3>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>Дээд буланд байгаа хэлний сонголтоос "Англи"-г сонгоод дахин орно уу.</p>
          </div>
        </div>
      </div>
    );
  }

  const counts = { known: 0, review: 0, new: 0 };
  words.forEach(w => { counts[verbStatus(progress[w.id])]++; });
  const total = words.length;
  const pct = total ? Math.round((counts.known / total) * 100) : 0;

  return (
    <div style={{ paddingBottom: 90 }}>
      <PageHeader title="Дүрмийн бус үйл үг" subtitle="Англи хэлний өнгөрсөн ба өнгөрсөн төгс цагийн дүрмийн бус хувилбарууд." streak={streak} />

      <div className="responsive-sidebar" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 280px', gap: 20, padding: '0 28px', alignItems: 'start' }}>
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text)' }}>
                  Таны ахиц: <span style={{ color: 'var(--purple)' }}>{pct}%</span> ({counts.known}/{total} үг)
                </div>
                <div style={{ height: 8, background: 'var(--bg-alt)', borderRadius: 6, overflow: 'hidden', marginTop: 8, width: 280, maxWidth: '100%' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#a855f7,#7c3aed)', borderRadius: 6, transition: 'width 0.4s' }} />
                </div>
              </div>
              <button onClick={jumpToLearn} className="btn btn-purple" style={{ padding: '11px 20px' }}>🎮 Тоглоомоор сурах</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 4, marginBottom: 16, borderBottom: '1.5px solid var(--border)', overflowX: 'auto' }}>
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
                borderBottom: `2px solid ${tab === t ? 'var(--purple)' : 'transparent'}`,
                color: tab === t ? 'var(--purple)' : 'var(--text-sub)', fontWeight: 800, fontSize: 14,
              }}>{t}</button>
            ))}
          </div>

          {tab === 'Үг' && <WordsTab words={words} progress={progress} lang={lang} catId={CAT_ID} onOpen={setDrawerWord} />}
          {tab === 'Сургах' && <LearnTab words={words} progress={progress} onRate={(id, rating) => persist(recordRating(progress, id, rating))} jumpSignal={learnJump} />}
          {tab === 'Тест хийх' && <TestTab words={words} progress={progress} onAttempt={(id, pastOk, partOk) => persist(recordAttempt(progress, id, pastOk, partOk))} />}
          {tab === 'Тэмдэглэл' && <NotesTab words={words} lang={lang} catId={CAT_ID} />}
        </div>

        <Sidebar words={words} progress={progress} counts={counts} total={total} pct={pct} onLearn={jumpToLearn} />
      </div>

      {drawerWord && (
        <WordDrawer word={drawerWord} lang={lang} catId={CAT_ID} progress={progress[drawerWord.id]}
          onClose={() => setDrawerWord(null)}
          onPractice={() => { setDrawerWord(null); jumpToLearn(); }} />
      )}
    </div>
  );
}
