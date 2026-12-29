(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const nav = $('.nav');
  const toggle = $('.nav__toggle');
  const contact = $('#contact');
  const links = $$('.nav__link[href^="#"]').map(link => [link, $(link.hash)]);

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-locked', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть навигацию' : 'Открыть навигацию');
    $('main').inert = open;
    $('footer').inert = open;
    if (open) links[0][0].focus({preventScroll:true});
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', e => {
    if (nav.classList.contains('is-open') && e.target.closest('a, [data-contact]')) setMenu(false);
  }, true);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));
  function updateNav() {
    nav.classList.toggle('scrolled', scrollY > 28);
    const target = links.filter(([,section]) => section.getBoundingClientRect().top <= innerHeight * .36).pop();
    links.forEach(([link]) => {
      if (target && target[0] === link) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    if(event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.querySelector(link.hash);
    if(!target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if(location.hash!==link.hash) history.pushState(null,'', link.hash);
    if(!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:'smooth',block:'start'});
  }));
  updateNav();
  addEventListener('scroll',updateNav,{passive:true});
  addEventListener('resize', updateNav);

  $$('[data-demo]').forEach(b => b.addEventListener('click', () => window.openDemo(b.dataset.demo)));
  const steps = $$('[data-journey]');
  steps.forEach(button => button.addEventListener('click', () => {
    steps.forEach(b => {
      const active = b === button;
      b.setAttribute('aria-expanded', String(active));
      b.getAttribute('aria-controls').split(' ').forEach(id => {
        document.getElementById(id).hidden = !active;
      });
    });
    const scene = button.dataset.journey;
    $('#scene-demo').dataset.demo = scene === 'pickup' ? 'pickup' : 'table';
    $('#scene-demo span').textContent = {table:'Открыть меню',pickup:'Сделать предзаказ',pos:'Собрать заказ в демо'}[scene];
  }));
  const status = ['Новый заказ', 'Кухня и бар готовят', 'Готово к подаче', 'Заказ выдан'];
  const actions = ['Принять заказ', 'Отметить готовым', 'Выдать заказ', 'Повторить демо'];
  let posStep = 0;
  $('#process').addEventListener('click', () => {
    posStep = (posStep+1) % status.length;
    $('#pos-status').textContent = status[posStep];
    $('#process').textContent = actions[posStep];
  });

  const amount = $('#amount');
  const presets = $$('[data-amount]');
  const formatter = new Intl.NumberFormat('ru-RU',{minimumFractionDigits:0,maximumFractionDigits:2});
  // Keep monetary arithmetic in tyiyn, rounded half-up to the nearest tyiyn.
  function calculate() {
    const text = amount.value.replaceAll(/\s/g,'').replace(',','.');
    const base = Math.round(Number(text) * 100);
    const valid = /^\d+(?:\.\d{0,2})?$/.test(text) && base >= 100 && base <= 10000000;
    amount.setAttribute('aria-invalid', String(!valid));
    $('#amount-error').hidden = valid;
    const fee = Math.floor((base * 15 + 500) / 1000);
    const display = n => valid ? formatter.format(n/100)+'\u00a0сом' : '—';
    $('#restaurant').textContent = display(base);
    $('#fee').textContent = display(fee);
    $('#guest').textContent = display(base+fee);
    presets.forEach(b => b.setAttribute('aria-pressed', String(valid && Number(b.dataset.amount)*100 === base)));
  }
  amount.addEventListener('input',calculate);
  amount.addEventListener('focus', () => amount.select());
  presets.forEach(b => b.addEventListener('click', () => { amount.value = b.dataset.amount; calculate(); }));
  calculate();

  $$('.cases details').forEach(item => item.addEventListener('toggle', () => {
    if (item.open) $$('.cases details').forEach(d => { if (d !== item) d.open = false; });
  }));
  $$('[data-contact]').forEach(b => b.addEventListener('click', () => {
    $('.feedback').textContent = '';
    contact.showModal();
  }));
  $('#contact .x').addEventListener('click', () => contact.close());
  contact.addEventListener('click', e => {
    if (e.target !== contact) return;
    const r = contact.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) contact.close();
  });
  $('.copy').addEventListener('click', async () => {
    const name = $('.handle span');
    let done = false;
    try {
      await navigator.clipboard.writeText(name.textContent);
      done = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(name);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { done = document.execCommand('copy'); } catch {}
      if(done) selection.removeAllRanges();
    }
    $('.feedback').textContent = done ? 'Имя скопировано' : 'Скопируйте выделенное имя';
  });
})();
window.addEventListener('load', function markInteractive() {
  document.documentElement.dataset.ready = '1';
});
