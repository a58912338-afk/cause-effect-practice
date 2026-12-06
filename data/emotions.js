/* 감정 낱말 (계획.md 2-4)
   기본 4개는 3단계 전체에서, 확장 4개는 3단계 후반 문항에서만 함께 쓴다.
   그림은 art.js의 얼굴(같은 키)과 낱말이 짝이다. */
window.EMOTIONS = {
  joy: { name: '기뻐요' },
  sad: { name: '슬퍼요' },
  angry: { name: '화나요' },
  scared: { name: '무서워요' },
  surprised: { name: '놀라요' },
  worried: { name: '걱정돼요' },
  upset: { name: '속상해요' },
  shy: { name: '부끄러워요' }
};
window.EMOTION_BASIC = ['joy', 'sad', 'angry', 'scared'];
window.EMOTION_EXTRA = ['surprised', 'worried', 'upset', 'shy'];

/* 고정 등장인물. 이름은 2026-12-07 사용자 위임으로 무작위로 정함(성별을 짐작하기 어려운 받침 있는 이름).
   바꿀 때는 받침 있는 이름을 써야 조사(이/은/을/과)가 그대로 맞는다. */
window.CHARS = {
  h: { name: '도담', role: '나' },
  d: { name: '아람', role: '친구' },
  t: { name: '선생님', role: '선생님' }
};
