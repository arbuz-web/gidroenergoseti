'use strict';

const WA_PHONE = '+7 (962) 585-15-55';
const PHONE = '+7 (914) 208-12-22';
const EMAIL = 'ges_gnb@mail.ru';
const chatNumber = WA_PHONE.replace(/\D/g, '');
const SOCIAL_LINKS = {
  whatsapp: 'https://wa.me/' + chatNumber,
  telegram: 'https://t.me/+' + chatNumber,
  max: 'https://max.ru/u/f9LHodD0cOKEBzz6C3xd8ErOWElI-_iTOAp9OxP7Lkzo3RKFFa7arwBZxZg'
};
// Читаем названия из разметки, чтобы карточки были доступны и без JavaScript.
const SERVICES = Array.from(document.querySelectorAll('.tile'), card => ({
  card,
  title: card.querySelector('h3').textContent,
  category: card.dataset.service,
  price: 'Цена уточняется'
}));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const menu = document.querySelector('#menu');
const burger = document.querySelector('.burger');
const modal = document.querySelector('#application');
const inline = document.querySelector('#inline-request');
const filters = document.querySelector('.filters');
const projects = document.querySelector('.projects');
const prices = document.querySelector('.prices');
const projectDialog = document.querySelector('#project-detail');
const projectCards = Array.from(projects.children);
const serviceSelect = inline.querySelector('select');

document.documentElement.classList.add('js');
function setContact(selector, value, href) {
  const field = document.querySelector('.contact ' + selector);
  field.textContent = value;
  field.closest('a').href = href;
}
setContact('[data-tel]', PHONE, 'tel:+' + PHONE.replace(/\D/g, ''));
setContact('[data-phone]', WA_PHONE, 'tel:+' + chatNumber);
document.querySelector('#year').textContent = new Date().getFullYear();
setContact('[data-email]', EMAIL, 'mailto:' + EMAIL);
document.querySelectorAll('svg').forEach(svg => svg.setAttribute('aria-hidden', 'true'));

burger.hidden = false;
const desktop = window.matchMedia('(min-width: 1051px)');
desktop.addEventListener('change', () => {
  if (desktop.matches && menu.open) menu.close();
});
burger.addEventListener('click', () => menu.showModal());
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.scrollTop = 0);
});
menu.addEventListener('click', event => {
  if (event.target.closest('a')) menu.close();
});

const photoDialog = document.querySelector('#equipment-photo');
const equipmentImage = new Image();
document.querySelectorAll('.photo-link').forEach(link => {
  const name = link.closest('article').querySelector('h3').textContent;
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-label', 'Открыть фото. ' + name);
  link.addEventListener('click', event => {
    event.preventDefault();
    equipmentImage.alt = name;
    equipmentImage.src = link.href;
    photoDialog.append(equipmentImage);
    photoDialog.showModal();
  });
});

// На схеме одновременно открыто одно пояснение.
let activeMarker;
function hideNote() {
  if (!activeMarker) return;
  document.getElementById(activeMarker.getAttribute('aria-controls')).hidden = true;
  activeMarker.setAttribute('aria-expanded', 'false');
  activeMarker = null;
}
document.addEventListener('click', event => {
  if (event.target.closest('.note')) return;
  const marker = event.target.closest('.marker button');
  const opening = marker && marker !== activeMarker;
  hideNote();
  if (opening) {
    activeMarker = marker;
    marker.setAttribute('aria-expanded', 'true');
    document.getElementById(marker.getAttribute('aria-controls')).hidden = false;
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') hideNote();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.marker')) hideNote();
});

function reveal(element, delay = 0) {
  if (reducedMotion.matches || !element.animate) return;
  return element.animate([
    { opacity: 0, transform: 'translateY(12px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 360, delay, easing: 'ease-out', fill: 'backwards' });
}

function addFilter(label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.setAttribute('aria-pressed', String(label === 'Все'));
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    for (const item of filters.children) item.setAttribute('aria-pressed', String(item === button));
    let count = 0;
    projectCards.forEach(card => {
      card.hidden = label !== 'Все' && card.dataset.category !== label;
      if (!card.hidden) reveal(card, count++ * 65);
    });
    projectCards.forEach(card => card.classList.toggle('solo', count === 1 && !card.hidden));
    document.querySelector('#category-status').textContent = 'Категория «' + label + '». Показано проектов — ' + count + '.';
  });
  filters.append(button);
}

filters.hidden = false;
addFilter('Все');
new Set(projectCards.map(card => card.dataset.category)).forEach(addFilter);
projectCards.forEach(card => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'jump';
  button.textContent = 'Подробнее';
  button.setAttribute('aria-label', 'Подробнее. ' + card.querySelector('h3').textContent);
  button.setAttribute('aria-haspopup', 'dialog');
  button.append(document.querySelector('.actions .button svg').cloneNode(true));
  button.addEventListener('click', () => {
    const body = projectDialog.querySelector('.project-body');
    const title = document.createElement('h2');
    title.id = 'project-title';
    title.textContent = card.querySelector('h3').textContent;
    body.replaceChildren(title, card.querySelector('.media').cloneNode(true));
    card.querySelectorAll('p').forEach(p => body.append(p.cloneNode(true)));
    projectDialog.showModal();
    projectDialog.scrollTop = 0;
  });
  card.append(button);
});

function showApplication(service = '') {
  if (menu.open) menu.close();
  const form = modal.querySelector('form');
  form.elements.service.value = service;
  modal.showModal();
  modal.querySelector('.request').scrollTop = 0;
}

prices.replaceChildren();
SERVICES.forEach(({title, category, price, card}) => {
  serviceSelect.add(new Option(category, category));
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Оставить заявку';
  button.setAttribute('aria-label', 'Оставить заявку на услугу «' + title + '»');
  button.setAttribute('aria-haspopup', 'dialog');
  const arrow = document.createElement('span');
  arrow.className = 'square';
  arrow.append(document.querySelector('.actions .button svg').cloneNode(true));
  button.append(arrow);
  button.addEventListener('click', () => showApplication(category));
  card.append(button);


  const row = document.createElement('div');
  const name = document.createElement('dt');
  const cost = document.createElement('dd');
  name.textContent = title;
  cost.textContent = price;
  row.append(name, cost);
  prices.append(row);
});

const popup = inline.cloneNode(true);
popup.removeAttribute('id');
const modalTitle = popup.querySelector('h3');
modalTitle.id = 'modal-heading';
modal.append(modalTitle, popup);
document.querySelectorAll('[data-request]').forEach(link => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    event.preventDefault();
    showApplication();
  });
});

const chooser = document.querySelector('#messengers');
const choices = chooser.querySelector('.choices');
const feedback = chooser.querySelector('.copy-feedback');
const copyStatus = feedback.querySelector('.copy-hint');
let copyTimer;
let copyAttempt = 0;
let copyHint = '';

function hideCopyNotice() {
  clearTimeout(copyTimer);
  feedback.classList.remove('copied');
}
const manualCopy = chooser.querySelector('textarea');
let draft = '';

function initChannels() {
  const panel = document.querySelector('#quick-menu');
  for (const link of document.querySelectorAll('[data-channels] a')) {
    const key = link.dataset.chat;
    const url = SOCIAL_LINKS[key];
    if (url) {
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('role');
      link.removeAttribute('title');
      link.removeAttribute('aria-disabled');
      link.querySelector('small')?.remove();
    }
    panel.append(link.cloneNode(true));
    const choice = link.cloneNode(true);
    if (key === 'max') choice.querySelector('img').src = 'images/max-white.png';
    choices.append(choice);
  }
}

// При запрете доступа к буферу оставляем текст доступным для ручного выделения.
async function copyDraft() {
  const attempt = ++copyAttempt;
  const message = draft;
  if (!message) return;
  try {
    await navigator.clipboard.writeText(message);
    if (attempt !== copyAttempt) return;
    manualCopy.hidden = true;
    copyStatus.textContent = copyHint;
    clearTimeout(copyTimer);
    feedback.classList.add('copied');
    copyTimer = setTimeout(hideCopyNotice, 4000);
  } catch {
    if (attempt !== copyAttempt) return;
    hideCopyNotice();
    copyStatus.textContent = 'Браузер не разрешил копирование. Скопируйте текст ниже и вставьте в чат.';
    manualCopy.value = message;
    manualCopy.hidden = false;
    manualCopy.focus();
    manualCopy.select();
  }
}

function chooseMessenger(form) {
  const { service, locality, comment } = form.elements;
  draft = [
    'Здравствуйте! Хотел бы оставить заявку.',
    '',
    'Услуга: ' + service.value,
    'Населённый пункт: ' + locality.value.trim(),
    'Комментарий: ' + (comment.value.trim() || '—')
  ].join('\n');
  const query = '?text=' + encodeURIComponent(draft);
  // Длинные адреса могут обрезаться при переходе из браузера в приложение.
  const longMessage = query.length + Math.max(SOCIAL_LINKS.telegram.length, SOCIAL_LINKS.whatsapp.length) > 2000;
  for (const link of choices.querySelectorAll('a[href]')) {
    const key = link.dataset.chat;
    const base = SOCIAL_LINKS[key];
    const copy = key === 'max' || longMessage;
    link.href = copy ? base : base + query;
    link.onclick = copyDraft;
  }
  copyHint = longMessage
    ? 'Для длинной заявки скопируем текст при выборе мессенджера. Вставьте его в чат.'
    : 'Если чат откроется без текста, вернитесь сюда и скопируйте заявку.';
  copyStatus.textContent = copyHint;
  chooser.showModal();
}

chooser.querySelector('.copy').addEventListener('click', copyDraft);
chooser.addEventListener('close', () => {
  ++copyAttempt;
  hideCopyNotice();
  draft = '';
  manualCopy.value = '';
  manualCopy.hidden = true;
  copyStatus.textContent = '';
  for (const link of choices.querySelectorAll('a[href]')) {
    link.href = SOCIAL_LINKS[link.dataset.chat];
    link.onclick = null;
  }
});

function prepareForm(container, id) {
  const form = container.querySelector('form');
  const hint = form.querySelector('.hint');
  hint.id = id + '-hint';
  form.elements.comment.setAttribute('aria-describedby', hint.id);
  form.addEventListener('submit', event => {
    event.preventDefault();
    chooseMessenger(form);
  });
  form.hidden = false;
}

initChannels();
prepareForm(inline, 'inline');
prepareForm(popup, 'modal');

function initSlider() {
  const hero = document.querySelector('.hero');
  const slides = [...hero.querySelectorAll('.intro')];
  const photos = hero.querySelectorAll('.backdrops img');
  const indicators = [...hero.querySelectorAll('.indicators button')];
  const toggle = hero.querySelector('.autoplay');
  const jump = hero.querySelector('.jump');
  const labels = ['Наши услуги', 'Вся техника', 'Все проекты', 'О компании'];
  const duration = 8000;
  let index = 0;
  let running = !reducedMotion.matches;
  let visible = true;
  let timer;
  let progress;
  let started;
  let elapsed = 0;

  // Один таймер для слайда и индикатора. Пауза сохраняет оставшееся время.
  function sync() {
    if (timer !== undefined) elapsed += performance.now() - started;
    clearTimeout(timer);
    timer = undefined;
    progress?.cancel();
    toggle.setAttribute('aria-label', running ? 'Остановить автопрокрутку' : 'Включить автопрокрутку');
    toggle.querySelector('use').setAttribute('href', running ? '#pause' : '#play');
    const active = !loadingPhoto && running && visible && !document.hidden && !document.querySelector('dialog[open]');
    if (!reducedMotion.matches && indicators[index].animate) {
      progress = indicators[index].querySelector('i').animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration, fill: 'both' }
      );
      progress.currentTime = elapsed;
      if (!active) progress.pause();
    }
    if (active) {
      started = performance.now();
      timer = setTimeout(() => select(requested + 1, false), Math.max(0, duration - elapsed));
    }
  }

  // Подгружаем соседний кадр, пока виден текущий.
  function loadPhoto(photo) {
    if (photo.hasAttribute('src')) return;
    if (photo.dataset.srcset) photo.srcset = photo.dataset.srcset;
    photo.src = photo.dataset.src;
  }
  let loadingPhoto = false;
  let requested = 0;
  let revision = 0;
  async function select(next, manual = true) {
    const ticket = ++revision;
    loadingPhoto = true;
    clearTimeout(timer);
    timer = undefined;
    requested = (next + slides.length) % slides.length;
    const photo = photos[requested];
    loadPhoto(photo);
    try {
      await photo.decode();
    } catch {
      if (ticket === revision) {
        loadingPhoto = false;
        requested = index;
        elapsed = 0;
        sync();
      }
      return;
    }
    if (ticket !== revision) return;
    loadingPhoto = false;
    elapsed = 0;
    index = requested;
    loadPhoto(photos[(index + 1) % photos.length]);
    slides.forEach((slide, i) => {
      const current = i === index;
      slide.classList.toggle('current', current);
      photos[i].classList.toggle('current', current);
      slide.setAttribute('aria-hidden', String(!current));
      if (current) indicators[i].setAttribute('aria-current', 'true');
      else indicators[i].removeAttribute('aria-current');
    });
    jump.href = '#' + indicators[index].dataset.link;
    jump.querySelector('span').textContent = labels[index];
    if (manual) {
      hero.querySelector('#slide-status').textContent = indicators[index].getAttribute('aria-label');
    }
    sync();
  }

  if (photos[0].complete) loadPhoto(photos[1]);
  else photos[0].addEventListener('load', () => loadPhoto(photos[1]), { once: true });
  hero.querySelector('.slider-controls').hidden = false;
  indicators.forEach((item, i) => item.addEventListener('click', () => select(i)));
  hero.querySelector('.prev').addEventListener('click', () => select(requested - 1));
  hero.querySelector('.next').addEventListener('click', () => select(requested + 1));
  toggle.addEventListener('click', () => {
    running = !running;
    sync();
  });
  hero.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') select(requested - 1);
    if (event.key === 'ArrowRight') select(requested + 1);
  });
  let origin;
  hero.addEventListener('touchstart', event => {
    origin = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  hero.addEventListener('touchend', event => {
    if (!origin) return;
    const dx = event.changedTouches[0].clientX - origin.clientX;
    const dy = event.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) select(requested + (dx < 0 ? 1 : -1));
    origin = null;
  }, { passive: true });
  hero.addEventListener('touchcancel', () => origin = null, { passive: true });
  document.addEventListener('visibilitychange', sync);
  document.querySelectorAll('dialog').forEach(dialog => {
    new MutationObserver(sync).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(hero);
  }
  reducedMotion.addEventListener('change', () => {
    running = !reducedMotion.matches;
    sync();
  });
  sync();
}

function initContactMenu() {
  const quick = document.querySelector('.quick');
  const trigger = quick.querySelector('.quick-toggle');
  const panel = quick.querySelector('#quick-menu');
  quick.querySelector('.quick-phone').href = 'tel:+' + chatNumber;
  quick.hidden = false;
  // Проверяем только элементы в зоне кнопки, один раз за кадр.
  let frame;
  function checkOverlap() {
    frame = null;
    const box = trigger.getBoundingClientRect();
    const blocked = phoneLayout.matches && panel.inert &&
      [...document.querySelectorAll('main :is(a,button,summary,input,textarea,select,label), footer a')]
        .some(item => {
          const rect = item.getBoundingClientRect();
          return rect.width && rect.right > box.left && rect.left < box.right &&
            rect.bottom > box.top && rect.top < box.bottom;
        });
    quick.classList.toggle('obstructed', blocked);
  }
  function scheduleCheck() {
    if (!frame) frame = requestAnimationFrame(checkOverlap);
  }
  window.addEventListener('scroll', scheduleCheck, { passive: true });
  window.addEventListener('resize', scheduleCheck);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleCheck).observe(document.body);
  scheduleCheck();
  // Если мобильное меню попадает на кнопку или поле, оставляем элемент над ним.
  function makeRoomForPanel() {
    if (!window.matchMedia('(max-width: 759px)').matches) return;
    const edge = quick.getBoundingClientRect().bottom + 7;
    const top = edge - panel.offsetHeight - 8;
    const targets = document.querySelectorAll(
      'main .button, main input, main select, main textarea, .contact, .channels, .hours, .footer a, .slider-controls'
    );
    let shift = 0;
    for (const target of targets) {
      const rect = target.getBoundingClientRect();
      if (rect.height && rect.top < edge && rect.bottom > top) {
        shift = Math.max(shift, rect.bottom - top);
      }
    }
    if (shift) window.scrollBy({ top: shift, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  function expand(open) {
    if (open) makeRoomForPanel();
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? 'Закрыть способы связи' : 'Способы связи');
    panel.inert = !open;
    scheduleCheck();
  }
  trigger.addEventListener('click', () => expand(panel.inert));
  function closeOnScroll() {
    if (!panel.inert && phoneLayout.matches) expand(false);
  }
  window.addEventListener('touchmove', closeOnScroll, { passive: true });
  window.addEventListener('wheel', closeOnScroll, { passive: true });
  panel.addEventListener('click', event => {
    if (event.target.closest('a[href]')) {
      expand(false);
      trigger.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    if (!panel.inert && !quick.contains(event.target)) expand(false);
  });
  document.addEventListener('focusin', event => {
    if (!panel.inert && !quick.contains(event.target)) expand(false);
  });
  document.addEventListener('keydown', event => {
    if (!panel.inert && event.key === 'Escape') {
      expand(false);
      trigger.focus();
    }
  });
}

// Штанга и инструмент движутся по одной кривой. Маска открывает пройденную часть канала.
function initDiagrams() {
  const route = document.querySelector('#route');
  if (!route.getTotalLength || !route.animate) return;
  const length = route.getTotalLength();
  const frames = Array.from({ length: 81 }, (_, i) => {
    const distance = length * i / 80;
    const point = route.getPointAtLength(distance);
    const a = route.getPointAtLength(Math.max(0, distance - 1));
    const b = route.getPointAtLength(Math.min(length, distance + 1));
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    return {
      tool: { transform: 'translate(' + point.x + 'px,' + point.y + 'px) rotate(' + angle + 'rad)' },
      mask: { transform: 'translateX(' + (point.x - 238) + 'px)' }
    };
  });

  document.querySelectorAll('.stage').forEach((stage, i) => {
    const replay = stage.querySelector('.replay');
    const sequence = i === 0 ? frames : [...frames].reverse();
    let animations = [];
    function run() {
      animations.forEach(animation => animation.cancel());
      if (reducedMotion.matches) return;
      const options = { duration: 4600, easing: 'ease-in-out', fill: 'forwards' };
      animations = [
        stage.querySelector('.head').animate(sequence.map(frame => frame.tool), options),
        stage.querySelector('.sweep').animate(sequence.map(frame => frame.mask), options)
      ];
    }
    replay.hidden = reducedMotion.matches;
    replay.addEventListener('click', run);
    reducedMotion.addEventListener('change', () => {
      replay.hidden = reducedMotion.matches;
      if (reducedMotion.matches) animations.forEach(animation => animation.cancel());
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run();
      }, { threshold: .35 });
      observer.observe(stage.querySelector('svg'));
    }
  });
}

// При скрытии адресной строки меняется только высота окна. Сохраняем
// выбранный при загрузке размер до поворота телефона или смены ширины.
let layoutWidth;
function syncPhoneLayout() {
  const root = document.documentElement;
  const width = root.clientWidth;
  if (width === layoutWidth) return;
  layoutWidth = width;
  const compact = width <= 520 && window.matchMedia('(max-height: 730px)').matches;
  root.classList.toggle('compact-screen', compact);
  if (width <= 520) root.style.setProperty('--phone-height', root.clientHeight + 'px');
  else root.style.removeProperty('--phone-height');
}
syncPhoneLayout();
window.addEventListener('resize', syncPhoneLayout, { passive: true });
const phoneLayout = window.matchMedia('(max-width: 759px), (max-width: 1050px) and (pointer: coarse)');


initSlider();
initContactMenu();
initDiagrams();


// Не запускаем появление секций на телефонах, включая альбомную ориентацию.
// Наблюдатели слайдера и схем ГНБ работают независимо.
if ('IntersectionObserver' in window) {
  const pending = new Set(document.querySelectorAll('main > section:not(.hero) h2, .cards article, .benefits article, .equipment article, .steps li, .about-media, .team, .questions, .request#inline-request'));
  const running = new Set();
  const observer = new IntersectionObserver(entries => {
    if (phoneLayout.matches || reducedMotion.matches) return;
    const sequence = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = entry.target;
      observer.unobserve(item);
      pending.delete(item);
      const group = item.parentElement;
      const index = sequence.get(group) || 0;
      sequence.set(group, index + 1);
      const animation = reveal(item, Math.min(index, 4) * 65);
      if (animation) {
        running.add(animation);
        animation.onfinish = animation.oncancel = () => running.delete(animation);
      }
    }
  }, { rootMargin: '0px 0px -24px' });
  function syncScrollMotion() {
    if (!phoneLayout.matches && !reducedMotion.matches) {
      pending.forEach(item => observer.observe(item));
    } else {
      observer.disconnect();
      running.forEach(animation => animation.cancel());
    }
  }
  phoneLayout.addEventListener('change', syncScrollMotion);
  reducedMotion.addEventListener('change', syncScrollMotion);
  syncScrollMotion();
}

// Сохраняем нативную работу details. При изменении высоты плавно сдвигаем следующие строки.
const questions = Array.from(document.querySelectorAll('.questions details'));
questions.forEach((question, index) => {
  const summary = question.querySelector('summary');
  const answer = question.querySelector('p');
  let closing = false;
  summary.addEventListener('click', async event => {
    if (reducedMotion.matches || !answer.animate) return;
    event.preventDefault();
    if (closing) return;
    if (question.open) {
      closing = true;
      const fade = answer.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], 130);
      await fade.finished.catch(() => {});
      closing = false;
    }
    const before = question.offsetHeight;
    question.open = !question.open;
    const shift = before - question.offsetHeight;
    if (question.open) reveal(answer);
    questions.slice(index + 1).forEach(item => {
      item.animate([{ transform: 'translateY(' + shift + 'px)' }, { transform: 'translateY(0)' }],
        { duration: 230, easing: 'ease-out' });
    });
  });
});
