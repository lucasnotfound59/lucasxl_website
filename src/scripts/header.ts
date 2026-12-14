import { initLanguage } from './language';
import { initTheme } from './theme';

function startClock() {
  const clock = document.querySelector<HTMLElement>('.clock')!;
  const time = clock.querySelector('time')!;
  const hands = ['hour', 'minute', 'second'].map((name) => clock.querySelector('.' + name)!);
  let timer: number | undefined;
  const update = () => {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = Date.now();
    const local = new Date(now + 8 * 3600000);
    const seconds = local.getUTCSeconds();
    const minutes = local.getUTCMinutes() + seconds / 60;
    const hours = local.getUTCHours() + minutes / 60;
    const iso = local.toISOString();
    time.dateTime = iso.slice(0, 19) + '+08:00';
    time.textContent = iso.slice(11, 19);
    hands[0]!.setAttribute('transform', 'rotate(' + hours * 30 + ')');
    hands[1]!.setAttribute('transform', 'rotate(' + minutes * 6 + ')');
    hands[2]!.setAttribute('transform', 'rotate(' + seconds * 6 + ')');
    clock.hidden = false;
    timer = window.setTimeout(update, 1000 - (now % 1000) + 5);
  };
  update();
  document.addEventListener('visibilitychange', update);
}

function localizeControls() {
  const zh = document.documentElement.lang === 'zh-CN';
  const dark = document.documentElement.dataset.theme === 'dark';
  const labels = [
    ['.theme', dark ? 'Use light theme' : 'Use dark theme', dark ? '切换为浅色模式' : '切换为深色模式'],
    ['.system-theme', 'Use system colour theme', '跟随系统主题'],
    ['.langs', 'Language', '语言'],
    ['.hamburger', 'Menu', '菜单'],
    ['.main-nav', 'Portfolio', '个人作品集'],
    ['.close', 'Close', '关闭'],
    [
      '.stage',
      'Planetary gears. Drag or use arrow keys to rotate. Space starts or pauses motion. Home resets the view.',
      '行星齿轮组。拖动或按方向键旋转，按空格键运行或暂停，按 Home 键复位。',
    ],
    ['.reset', 'Reset view', '重置视图'],
    ['.switch', 'Model display', '模型视图'],
    ['.scene-switch', 'Visualization', '可视化展示'],
  ] as const;
  for (const [selector, en, cn] of labels) {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) continue;
    const name = zh ? cn : en;
    el.setAttribute('aria-label', name);
    if (el.title) el.title = name;
  }
  const still = document.querySelector('[data-renderer=static] .stage');
  still?.setAttribute('aria-label', zh ? '行星齿轮组' : 'Planetary gears');
  const ring = document.querySelector('[data-label=ring]');
  const sun = document.querySelector('[data-label=sun]');
  if (ring) ring.textContent = zh ? '内齿圈' : 'Ring gear';
  if (sun) sun.textContent = zh ? '太阳轮' : 'Sun gear';
}

export function initHeader() {
  window.addEventListener('portfolio:languagechange', localizeControls);
  window.addEventListener('portfolio:themechange', localizeControls);
  initLanguage();
  initTheme();
  startClock();
  const nav = document.querySelector<HTMLElement>('.main-nav')!;
  const menu = document.querySelector<HTMLButtonElement>('.hamburger')!;
  const links = Array.from(nav.querySelectorAll('a'));
  const toggleMenu = (open: boolean) => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    toggleMenu(open);
    if (open) links[0]?.focus({ preventScroll: true });
  });
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('open') && event.target instanceof Node && !menu.contains(event.target))
      toggleMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', (event) => {
    if (event.target instanceof Element && !event.target.closest('.site-head')) toggleMenu(false);
  });
  matchMedia('(min-width:761px)').addEventListener('change', () => toggleMenu(false));

  const sections = links.map((link) => link.hash?document.querySelector(link.hash):null);
  if (!sections.some(Boolean)) return;
  let current = -1;
  function update() {
    const offset = Math.max(110, innerHeight * 0.28);
    let index = 0;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= offset) index = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) index = sections.length - 1;
    if (index === current) return;
    current = index;
    links.forEach((link, i) => {
      if (index === i) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('portfolio:languagechange', update);
  update();
}
