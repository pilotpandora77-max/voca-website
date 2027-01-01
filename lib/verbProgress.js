// "Дүрмийн бус үйл үг" (irregular-verbs) feature-ийн spaced-repetition
// progress — аппын utils/verbProgress.js-тэй ижил зарчим (mastery ладдер +
// isDue), гэхдээ Past Simple/Past Participle-ийг тусад нь хянадаг тул
// "аль хэсгийг нь мэдэхгүй байгаа" (Хамгийн хэцүү 5 үг) гарган авах боломжтой.
// Синк: generic /api/userdata store-ийн 'verbProgress' key-ээр (localStorage-first,
// backend-рүү дэвсгэрт бичдэг) — шинэ backend route/collection шаардахгүй.
import { loadUserData, saveUserData } from './userdata';

const KEY = 'verbProgress';
const INTERVAL_DAYS = [1, 3, 7, 30, 90];
const WRONG_RETRY_MINUTES = 10;

export async function loadVerbProgress() {
  return loadUserData(KEY, {});
}

export function saveVerbProgress(all) {
  saveUserData(KEY, all);
}

function isDue(entry) {
  if (!entry.nextReview) return true;
  return new Date(entry.nextReview) <= new Date();
}

// 'new' = хэзээ ч оролдоогүй, 'review' = буруу байсан эсвэл дахин давтах
// хугацаа болсон, 'known' = зөв бөгөөд одоохондоо давтах шаардлагагүй.
export function verbStatus(entry) {
  if (!entry || !entry.reviewCount) return 'new';
  if (!entry.mastery) return 'review';
  return isDue(entry) ? 'review' : 'known';
}

function blankEntry() {
  return { reviewCount: 0, mastery: 0, pastAttempts: 0, pastCorrect: 0, partAttempts: 0, partCorrect: 0 };
}

// "Тест хийх"-ээс дуудна — Past Simple/Participle хоёрыг тус тусад нь graded.
export function recordAttempt(all, wordId, pastOk, partOk) {
  const prev = all[wordId] || blankEntry();
  const fullyCorrect = !!(pastOk && partOk);
  const now = Date.now();
  let mastery, nextReview;
  if (fullyCorrect) {
    mastery = Math.min((prev.mastery || 0) + 1, INTERVAL_DAYS.length);
    nextReview = new Date(now + INTERVAL_DAYS[mastery - 1] * 86400000).toISOString();
  } else {
    mastery = 0;
    nextReview = new Date(now + WRONG_RETRY_MINUTES * 60000).toISOString();
  }
  all[wordId] = {
    ...prev,
    pastAttempts: (prev.pastAttempts || 0) + 1, pastCorrect: (prev.pastCorrect || 0) + (pastOk ? 1 : 0),
    partAttempts: (prev.partAttempts || 0) + 1, partCorrect: (prev.partCorrect || 0) + (partOk ? 1 : 0),
    reviewCount: (prev.reviewCount || 0) + 1,
    mastery, nextReview,
    lastPastOk: !!pastOk, lastPartOk: !!partOk,
  };
  return all;
}

// "Сургах"-аас дуудна — хэрэглэгч өөрөө Хэцүү/Дунд/Амархан гэж үнэлнэ
// (typed graded биш, тул pastAttempts/partAttempts-д тооцохгүй, зөвхөн mastery
// ладдерийг ахиулна/бууруулна).
export function recordRating(all, wordId, rating) { // 'hard' | 'good' | 'easy'
  const prev = all[wordId] || blankEntry();
  const now = Date.now();
  let mastery, nextReview;
  if (rating === 'hard') {
    mastery = 0;
    nextReview = new Date(now + WRONG_RETRY_MINUTES * 60000).toISOString();
  } else {
    const step = rating === 'easy' ? 2 : 1;
    mastery = Math.min((prev.mastery || 0) + step, INTERVAL_DAYS.length);
    nextReview = new Date(now + INTERVAL_DAYS[mastery - 1] * 86400000).toISOString();
  }
  all[wordId] = { ...prev, mastery, nextReview, reviewCount: (prev.reviewCount || 0) + 1 };
  return all;
}

// Оролдсон боловч хамгийн бага нарийвчлалтай (Past+Participle нийлбэр
// хувиар) 5 үгийг буцаана — дор хаяж нэг удаа "Тест хийх"-ээр оролдсон
// үгсээс л сонгоно ("Сургах"-ын rating оролдлого биш).
export function hardestWords(all, words, n = 5) {
  return words
    .map(w => {
      const e = all[w.id];
      const attempts = (e?.pastAttempts || 0) + (e?.partAttempts || 0);
      if (!attempts) return null;
      const correct = (e.pastCorrect || 0) + (e.partCorrect || 0);
      return { word: w, acc: correct / attempts, attempts };
    })
    .filter(Boolean)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, n);
}
