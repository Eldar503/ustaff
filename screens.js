(() => {
  'use strict';
  const all = selector => [...document.querySelectorAll(selector)];
  const $ = selector => document.querySelector(selector);
  const topics = all('[data-group]');
  const groups = all('.frames');
  const slides = all('[data-slide]');
  const viewer = $('#viewer');
  const zoom = $('.zoom');
  const mobile = matchMedia('(max-width:699px)');
  const select = $('.selector select');
  const initialGroup = groups.findIndex(el => '#' + el.id === location.hash);
  let pos = 0;
  let restore;
  let gesture;
  let suppressTap = false;

  function present(index, updateURL = true) {
    const next = (index + slides.length) % slides.length;
    const chapter = Math.floor(next / 3);
    const show = groups[chapter];
    pos = next;
    topics.forEach((label, i) => {
      const on = chapter === i;
      label.setAttribute('aria-expanded', String(on));
      label.closest('.topic').querySelector('p').hidden = !on;
      groups[i].hidden = !on;
    });
    select.value = String(chapter);
    $('#summary').textContent = topics[chapter].closest('.topic').querySelector('p').textContent;
    slides.forEach((button, i) => button.toggleAttribute('data-first', pos === i));
    all('.position').forEach(text => {text.textContent = (pos + 1) + ' из ' + slides.length;});
    if (updateURL && location.protocol !== 'about:' && location.hash !== '#' + show.id) {
      history.replaceState(null, '', '#' + show.id);
    }
    if (viewer.open) {
      zoom.classList.remove('detail');
      const img = slides[pos].querySelector('img').cloneNode();
      img.loading = 'eager';
      zoom.replaceChildren(img);
      viewer.setAttribute('aria-label', img.alt);
      zoom.scrollTo(0,0);
    }
  }
  function open(index, source) {
    restore = source;
    viewer.showModal();
    present(index);
  }
  function advance(by) {
    present(pos + by);
  }
  topics.forEach((button, i) => button.addEventListener('click', () => present(i * 3)));
  select.addEventListener('change', () => present(3 * Number(select.value)));
  slides.forEach((button, i) => button.addEventListener('click', () => {
    if (!suppressTap) open(i, button);
  }));
  $('.all').addEventListener('click', e => open(0, e.currentTarget));
  all('[data-turn]').forEach(b => b.addEventListener('click', () => advance(Number(b.dataset.turn))));
  $('.leave').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => {
    if (e.target === $('.lightbox')) viewer.close();
  });
  zoom.addEventListener('click', e => {
    if (suppressTap || !e.target.matches('img')) return;
    const rect = e.target.getBoundingClientRect();
    const scale = Math.min(rect.width / 834, rect.height / 1796);
    const centerX = (e.clientX - rect.left - rect.width / 2) / (834 * scale) + .5;
    const centerY = (e.clientY - rect.top - rect.height / 2) / (1796 * scale) + .5;
    if (zoom.classList.toggle('detail')) {
      zoom.scrollTo(centerX * e.target.clientWidth - zoom.clientWidth / 2,
                    centerY * e.target.clientHeight - zoom.clientHeight / 2);
    }
  });
  viewer.addEventListener('close', () => {
    zoom.replaceChildren();
    zoom.classList.remove('detail');
    const focus = restore?.matches('.screen') ? slides[pos] : restore;
    focus?.focus({preventScroll:true});
  });
  document.addEventListener('keydown', event => {
    if ($('#demo').open || event.ctrlKey || event.metaKey || event.altKey || event.target === select) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const dir = event.key === 'ArrowLeft' ? -1 : 1;
    if (viewer.open || mobile.matches) advance(dir);
    else {
      present((Math.floor(pos/3) + dir)*3);
      if (topics.includes(event.target)) topics[Math.floor(pos/3)].focus({preventScroll:true});
      if (slides.includes(event.target)) slides[pos].focus({preventScroll:true});
    }
  });
  // Swipes never prevent vertical scrolling or zooming into a screen.
  for (const surface of [$('.display'), zoom]) {
    surface.addEventListener('touchstart', event => {
      gesture = event.touches.length === 1 && !zoom.classList.contains('detail') ? event.touches[0] : null;
      suppressTap = false;
    }, {passive:true});
    surface.addEventListener('touchend', event => {
      if (!gesture || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - gesture.clientX;
      const dy = event.changedTouches[0].clientY - gesture.clientY;
      gesture = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
      suppressTap = true;
      setTimeout(() => {suppressTap = false;}, 360);
      advance((dx < 0 ? 1 : -1) * (viewer.open || mobile.matches ? 1 : 3));
    }, {passive:true});
    surface.addEventListener('touchcancel', () => {gesture = null;}, {passive:true});
  }
  $('.try').addEventListener('click', () => window.openDemo('table'));
  present(Math.max(0, initialGroup) * 3, false);
})();
