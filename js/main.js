'use strict';

document.addEventListener('click', (e) => {
  if (!e.detail) return;
  const el = e.target.closest('button, a');
  if (el) el.blur();
});

document.querySelectorAll('.wiggle-title').forEach((title) => {
  title.addEventListener('mouseenter', () => {
    title.classList.remove('wiggle');
    void title.offsetWidth;
    title.classList.add('wiggle');
  });

  title.addEventListener('animationend', () => {
    title.classList.remove('wiggle');
  });
});

function enableWheelScroll(container) {
  if (!container) return;
  container.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      container.scrollLeft += e.deltaY * 3;
    }
  }, { passive: false });
}

function enableHoverScroll(container, arrow, step) {
  if (!container || !arrow) return;
  let scrolling = false;

  const scrollStep = () => {
    if (!scrolling) return;
    container.scrollLeft += step;
    requestAnimationFrame(scrollStep);
  };

  arrow.addEventListener('mouseenter', () => {
    arrow.classList.add('scrolling');
    scrolling = true;
    requestAnimationFrame(scrollStep);
  });

  arrow.addEventListener('mouseleave', () => {
    arrow.classList.remove('scrolling');
    scrolling = false;
  });
}


const projectSelector = document.querySelector('.project-selector');
const selectorArrow = document.querySelector('.selector-arrow');

enableWheelScroll(projectSelector);
enableHoverScroll(projectSelector, selectorArrow, 15);


const galleryParams = new URLSearchParams(window.location.search);
const galleryModal = document.getElementById('galleryModal');
const galleryCards = document.querySelectorAll('.gallery-card');

if (galleryModal) {
  const modalImg = galleryModal.querySelector('.gallery-modal-img');
  const modalClose = galleryModal.querySelector('.gallery-modal-close');
  const modalOverlay = galleryModal.querySelector('.gallery-modal-overlay');
  const modalPrev = galleryModal.querySelector('.gallery-modal-prev');
  const modalNext = galleryModal.querySelector('.gallery-modal-next');
  const modalContent = galleryModal.querySelector('.gallery-modal-content');
  const modalCaption = galleryModal.querySelector('.gallery-modal-caption');
  const modalTitle = galleryModal.querySelector('.gallery-modal-title');
  const modalInfo = galleryModal.querySelector('.gallery-modal-info');

  let visibleCards = [];
  let currentIndex = -1;

  // Снимаем фокус с кнопки после клика мышкой,
  // чтобы потом от Esc или стрелок вокруг неё не появлялась рамка
  const dropFocus = () => {
    if (document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  };

  function getVisibleCards() {
    return Array.from(galleryCards).filter((c) => !c.classList.contains('hidden'));
  }

  // Когда открытая картинка загрузилась, заранее тянем соседние,
  // чтобы по стрелкам они показывались сразу, без ожидания
  const preloadAt = (index) => {
    const card = visibleCards[(index + visibleCards.length) % visibleCards.length];
    const img = card && card.querySelector('.gallery-img');
    if (img && img.dataset.full) new Image().src = img.dataset.full;
  };

  modalImg.addEventListener('load', () => {
    if (!galleryModal.classList.contains('open') || visibleCards.length < 2) return;
    preloadAt(currentIndex + 1);
    preloadAt(currentIndex - 1);
  });

  function showCardAtIndex(index) {
    const card = visibleCards[index];
    if (!card) return;
    const img = card.querySelector('.gallery-img');
    if (!img) return;
    currentIndex = index;
    modalImg.src = img.dataset.full;
    modalImg.alt = img.alt;

    if (modalCaption) {
      const title = card.dataset.title || '';
      const info = card.dataset.info || '';
      modalTitle.textContent = title;
      modalInfo.textContent = info;
      modalInfo.hidden = !info;
      modalCaption.hidden = !title;
      modalContent.classList.toggle('has-caption', Boolean(title));
    }
  }

  function openModal(card) {
    visibleCards = getVisibleCards();
    const index = visibleCards.indexOf(card);
    showCardAtIndex(index === -1 ? 0 : index);
    galleryModal.classList.add('open');
    galleryModal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('modal-open');
    dropFocus();
  }

  function closeModal() {
    galleryModal.classList.remove('open');
    galleryModal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('modal-open');
    modalImg.src = '';
    dropFocus();
  }

  function showPrev() {
    if (!visibleCards.length) return;
    showCardAtIndex((currentIndex - 1 + visibleCards.length) % visibleCards.length);
  }

  function showNext() {
    if (!visibleCards.length) return;
    showCardAtIndex((currentIndex + 1) % visibleCards.length);
  }

  galleryCards.forEach((card) => {
    card.addEventListener('click', () => openModal(card));
  });

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', closeModal);
  modalPrev.addEventListener('click', (e) => { showPrev(); if (e.detail) dropFocus(); });
  modalNext.addEventListener('click', (e) => { showNext(); if (e.detail) dropFocus(); });

  document.addEventListener('keydown', (e) => {
    if (!galleryModal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });

  const openId = galleryParams.get('open');
  if (openId) {
    const targetCard = document.querySelector(`.gallery-card[data-id="${openId}"]`);
    if (targetCard) {
      openModal(targetCard);
    }
  }
}

const filterButtons = document.querySelectorAll('.filter-btn');

function applyFilter(filter) {
  galleryCards.forEach((card) => {
    const show = filter === 'all' || card.dataset.category === filter;
    card.classList.toggle('hidden', !show);
  });

  filterButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
}

if (filterButtons.length && galleryCards.length) {
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  applyFilter(galleryParams.get('filter') || 'all');
}

const backLink = document.getElementById('backLink');

if (backLink) {
  backLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = backLink.href;
    }
  });
}

const viewerImg = document.getElementById('projectViewerImg');
const viewerThumbsWrap = document.querySelector('.project-viewer-thumbs');
const viewerArrow = document.querySelector('.project-thumbs-arrow');

if (viewerImg && viewerThumbsWrap) {
  const thumbs = viewerThumbsWrap.querySelectorAll('.project-thumb');

  const showThumb = (thumb) => {
    const img = thumb.querySelector('img');
    if (!img) return;
    viewerImg.src = img.src;
    viewerImg.alt = img.alt;
    viewerImg.style.display = '';
    thumbs.forEach((t) => t.classList.remove('active'));
    thumb.classList.add('active');
  };

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => showThumb(thumb));
  });

  const initialThumb = viewerThumbsWrap.querySelector('.project-thumb.active') || thumbs[0];
  if (initialThumb) showThumb(initialThumb);

  enableWheelScroll(viewerThumbsWrap);
  enableHoverScroll(viewerThumbsWrap, viewerArrow, 12);
}
document.querySelectorAll('.compare').forEach((compare) => {
  const range = compare.querySelector('.compare-range');
  if (!range) return;
  const setPos = () => compare.style.setProperty('--pos', `${range.value}%`);
  range.addEventListener('input', setPos);
  setPos();
});

document.querySelectorAll('.process-wrap').forEach((wrap) => {
  const compare = wrap.querySelector('.compare');
  const before = compare.querySelector('.compare-before');
  const after = compare.querySelector('.compare-after');
  const list = wrap.querySelector('.process-list');
  const prev = wrap.querySelector('.process-prev');
  const next = wrap.querySelector('.process-next');
  if (!list) return;
  const thumbs = list.querySelectorAll('.process-thumb');
  const GAP = 14;

  const isColumn = () => getComputedStyle(list).flexDirection === 'column';

  const page = (dir) => {
    const cs = getComputedStyle(list);
    if (isColumn()) {
      const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      list.scrollBy({ top: dir * (list.clientHeight - pad + GAP), behavior: 'smooth' });
    } else {
      const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      list.scrollBy({ left: dir * (list.clientWidth - pad + GAP), behavior: 'smooth' });
    }
  };

  const updateButtons = () => {
    const col = isColumn();
    const pos = col ? list.scrollTop : list.scrollLeft;
    const max = col ? list.scrollHeight - list.clientHeight : list.scrollWidth - list.clientWidth;
    if (prev) prev.disabled = pos <= 1;
    if (next) next.disabled = pos >= max - 1;
  };

  const setRatio = () => {
    if (after.naturalWidth && after.naturalHeight) {
      wrap.style.setProperty('--ratio', (after.naturalWidth / after.naturalHeight).toFixed(4));
    }
  };
  after.addEventListener('load', setRatio);
  if (after.complete) setRatio();

  const fill = (thumb) => {
    const title = thumb.dataset.title || '';
    before.src = thumb.dataset.before;
    after.src = thumb.dataset.after;
    before.alt = title ? `${title}, эскиз` : 'Эскиз';
    after.alt = title ? `${title}, готовая работа` : 'Готовая работа';
    before.classList.toggle('fake-sketch', 'fake' in thumb.dataset);
  };

  const startThumb = list.querySelector('.process-thumb.active') || thumbs[0];
  if (startThumb) {
    thumbs.forEach((t) => t.classList.toggle('active', t === startThumb));
    fill(startThumb);
  }

  const select = (thumb) => {
    if (thumb.classList.contains('active')) return;
    thumbs.forEach((t) => t.classList.toggle('active', t === thumb));
    compare.classList.add('switching');
    setTimeout(() => {
      const show = () => compare.classList.remove('switching');
      after.addEventListener('load', show, { once: true });
      after.addEventListener('error', show, { once: true });
      fill(thumb);
      if (after.complete && after.naturalWidth) {
        setRatio();
        show();
      }
    }, 250);
  };

  thumbs.forEach((thumb) => thumb.addEventListener('click', () => select(thumb)));
  if (prev) prev.addEventListener('click', () => page(-1));
  if (next) next.addEventListener('click', () => page(1));
  list.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);
  updateButtons();
});

(() => {
  const targets = document.querySelectorAll('.section-title, .signature');
  if (!targets.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stick = (el) => {
    el.classList.add('slapped', 'slapping');
    setTimeout(() => el.classList.remove('slapping'), 1000);
  };

  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('slapped'));
    return;
  }

  const TRIGGER_FROM_BOTTOM = '42%';

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      stick(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: `0px 0px -${TRIGGER_FROM_BOTTOM} 0px` });

  targets.forEach((el) => observer.observe(el));

  const atBottom = () => {
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
    targets.forEach((el) => {
      if (el.classList.contains('slapped')) return;
      stick(el);
      observer.unobserve(el);
    });
    window.removeEventListener('scroll', atBottom);
  };
  window.addEventListener('scroll', atBottom, { passive: true });
  atBottom();
})();

(() => {
  const hint = document.querySelector('.scroll-hint');
  if (!hint) return;
  const update = () => document.documentElement.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
