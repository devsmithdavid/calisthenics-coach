// 호스팅(Netlify 무료 플랜)이 화면 오른쪽 아래에 넣는 배지가 하단 메뉴를 가리지 않도록
// 배지가 보이면 그 높이만큼 --nl-badge 변수를 잡아 하단 UI를 위로 올립니다.
export function watchHostBadge() {
  const root = document.documentElement;
  const update = () => {
    const el = document.getElementById('nl-badge-frame');
    const r = el?.getBoundingClientRect();
    const visible = !!el && !!r && r.height > 0 && r.width > 0 && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
    root.style.setProperty('--nl-badge', visible ? `${Math.ceil(r!.height)}px` : '0px');
  };
  update();
  new MutationObserver(update).observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ['style'] });
  const t = setInterval(update, 1000);
  setTimeout(() => clearInterval(t), 15000);
  window.addEventListener('resize', update);
  // 배지 iframe 자체 스타일 변화(숨기기 등)도 추적
  const iv = setInterval(() => {
    const el = document.getElementById('nl-badge-frame');
    if (el) {
      new MutationObserver(update).observe(el, { attributes: true });
      clearInterval(iv);
    }
  }, 500);
  setTimeout(() => clearInterval(iv), 15000);
}
