(() => {
  'use strict';

  const dialog = document.getElementById('demo');
  if (!dialog) return;

  const dishes = [
    { name: 'Паста', desc: 'Томаты и базилик', price: 540, group: 'Блюда' },
    { name: 'Лосось', desc: 'На гриле, со спаржей', price: 860, group: 'Блюда' },
    { name: 'Капучино', desc: '250 мл', price: 180, group: 'Напитки' },
    { name: 'Апельсиновый сок', desc: '300 мл', price: 220, group: 'Напитки' },
    { name: 'Тирамису', desc: 'Маскарпоне и кофе', price: 320, group: 'Десерты' },
    { name: 'Чизкейк', desc: 'Сливочный сыр', price: 300, group: 'Десерты' },
  ];
  const categories = ['Все', ...new Set(dishes.map(d => d.group))];
  const payments = ['Через банк', 'Apple Pay'];
  const delays = [15, 30, 45, 60];
  const bishkek = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Asia/Bishkek', hour: '2-digit', minute: '2-digit',
  });
  const currency = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const money = value => currency.format(value) + '\u00a0сом';
  const paths = {
    close: 'M6 6l12 12M6 18 18 6',
    back: 'm14 5-7 7 7 7',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    bag: 'M5 7h14l1.2 13H3.8L5 7Zm3 2V6a4 4 0 1 1 8 0v3',
    table: 'M3 9h18v4H3zM6 13l-1 7m13-7 1 7M3.5 6.5h17',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
    check: 'm5 12 4.5 4.5L19 7',
    down: 'm6 9 6 6 6-6',
  };
  const icon = key => `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path d="${paths[key]}"/></svg>`;

  let order;
  let previousOverflow;

  function reset(mode) {
    order = {
      page: 'menu', mode: mode === 'pickup' ? 'pickup' : 'table', category: 'Все',
      counts: dishes.map(() => 0), payment: 0, delay: 15, start: Date.now(),
    };
  }

  function totals() {
    const subtotal = dishes.reduce((sum, dish, i) => sum + dish.price * order.counts[i], 0);
    const fee = Math.round(subtotal * 1.5) / 100;
    return { subtotal, fee, total: subtotal + fee, count: order.counts.reduce((a, b) => a + b, 0) };
  }

  const pickupTime = minutes => bishkek.format(order.start + minutes * 60000);
  const photo = i => `<span class="dm-photo" aria-hidden="true"
    style="background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%"></span>`;

  function steps(i) {
    const count = order.counts[i];
    const name = dishes[i].name;
    return `<div class="dm-steps" data-steps="${i}">
      ${count ? `<button data-do="less" aria-label="Убрать одну порцию. ${name}">${icon('minus')}</button>
      <span>${count}</span>` : ''}
      <button data-do="add" aria-label="Добавить в корзину. ${name}">${icon('plus')}</button>
    </div>`;
  }

  function delivery() {
    return `<div class="dm-segment" role="group" aria-label="Как получить заказ">
      <button data-do="table" aria-pressed="${order.mode === 'table'}">${icon('table')}Стол 07</button>
      <button data-do="pickup" aria-pressed="${order.mode === 'pickup'}">${icon('bag')}С собой</button>
    </div>
    ${order.mode === 'pickup' ? `<label class="dm-time">
      ${icon('clock')}<span>Самовывоз<small>Время Бишкека</small></span>
      <select aria-label="Время самовывоза по Бишкеку">
        ${delays.map(m => `<option value="${m}" ${order.delay === m ? 'selected' : ''}>
          ${pickupTime(m)} (+${m} мин)</option>`).join('')}
      </select>${icon('down')}
    </label>` : ''}`;
  }

  function catalog() {
    return `<div class="dm-categories" role="group" aria-label="Разделы меню">
      ${categories.map(cat => `<button data-do="category" aria-pressed="${cat === order.category}">${cat}</button>`).join('')}
    </div>
    <ul class="dm-grid">${dishes.map((d, i) => order.category === 'Все' || d.group === order.category
      ? `<li>${photo(i)}<strong>${d.name}</strong><small>${d.desc}</small>
          <div class="dm-price">${money(d.price)}${steps(i)}</div>
        </li>` : '').join('')}</ul>`;
  }

  function basket() {
    return `<ul class="dm-list">
      ${dishes.map((dish, i) => order.counts[i]
        ? `<li>${photo(i)}<div>${dish.name}<small>${money(dish.price)} за шт.</small></div>${steps(i)}</li>`
        : '').join('')}
    </ul>
    <div class="dm-summary"></div>
    <div class="dm-options">Способ оплаты в демо</div>
    <div class="dm-segment" role="group" aria-label="Вариант оплаты в демо">
      ${payments.map((name, i) => `<button data-do="pay" aria-pressed="${order.payment === i}">${name}</button>`).join('')}
    </div>`;
  }

  function receipt() {
    const { subtotal, fee, total } = totals();
    const where = order.mode === 'table' ? 'Стол 07' : `С собой к ${pickupTime(order.delay)}`;
    return `<div class="dm-success">
      <div class="dm-done">${icon('check')}</div>
      <strong>Демо-заказ готов</strong>
      <p>Это пример заказа без списания денег и отправки на кухню.</p>
    </div>
    <div class="dm-ticket">
      <small>Пример заказа на кассе</small>
      <div class="dm-pair"><strong>Bistro</strong><strong>${where}</strong></div>
      <ul>${dishes.map((d, i) => order.counts[i]
        ? `<li class="dm-pair"><span>${order.counts[i]} × ${d.name}</span><span>${money(d.price * order.counts[i])}</span></li>`
        : '').join('')}</ul>
      <div class="dm-pair"><span>Комиссия с ресторана</span><span>0%</span></div>
      <div class="dm-pair"><strong>Ресторану</strong><strong>${money(subtotal)}</strong></div>
      <div class="dm-pair"><span>Сбор с гостя</span><span>${money(fee)}</span></div>
      <div class="dm-pair"><span>Итого для гостя</span><span>${money(total)}</span></div>
      <small>Оплата в демо · ${payments[order.payment]}</small>
    </div>`;
  }

  function refresh() {
    const { subtotal, fee, total, count } = totals();
    const summary = dialog.querySelector('.dm-summary');
    const footer = dialog.querySelector('.dm-footer');
    if (summary) {
      summary.innerHTML = `
        <div class="dm-pair"><span>Заказ</span><span>${money(subtotal)}</span></div>
        <div class="dm-pair"><span>Сервисный сбор 1,5%</span><span>${money(fee)}</span></div>
        <div class="dm-pair"><strong>Итого</strong><strong>${money(total)}</strong></div>`;
    }
    if (order.page === 'receipt') {
      footer.innerHTML = '<button class="dm-action" data-do="restart">Собрать новый заказ</button>';
    } else {
      const text = summary ? 'Подтвердить' : `${icon('bag')} Корзина · ${count}`;
      footer.innerHTML = `<button class="dm-action" data-do="${summary ? 'confirm' : 'cart'}" ${count ? '' : 'disabled'}>
        ${count ? `<span>${text}</span><span>${money(total)}</span>` : `${icon('bag')} Корзина пуста`}
      </button>
      <small>${count ? 'Включён сбор 1,5%' : 'Сервисный сбор 1,5%'} · Демо без списаний</small>`;
    }
  }

  function render(page, keepFocus) {
    order.page = page;
    const title = page === 'cart' ? 'Корзина' : 'Bistro';
    dialog.innerHTML = `<div class="dm-shell">
      <div class="dm-top">
        ${page === 'cart' ? `<button class="dm-round" data-do="menu" aria-label="Вернуться в меню">${icon('back')}</button>` : ''}
        <h2 id="dm-title" tabindex="-1">${title}</h2>
        <span class="dm-badge">Демо</span>
        <button class="dm-round" data-do="close" aria-label="Закрыть демо">${icon('close')}</button>
      </div>
      <div class="dm-content">
        ${page === 'receipt' ? receipt() : delivery() + (page === 'menu' ? catalog() : basket())}
      </div>
      <div class="dm-footer" aria-live="polite"></div>
    </div>`;
    refresh();
    const target = dialog.querySelector(keepFocus || '#dm-title');
    target?.focus({ preventScroll: true });
  }

  function changeCount(control, add) {
    const wrap = control.closest('[data-steps]');
    const i = Number(wrap.dataset.steps);
    const scroll = dialog.querySelector('.dm-content').scrollTop;
    order.counts[i] += add ? 1 : -1;
    if (order.page === 'cart' && !order.counts[i]) {
      if (!totals().count) return render('menu');
      wrap.closest('li').remove();
      dialog.querySelector('[data-do="menu"]').focus({ preventScroll: true });
    } else {
      const sibling = wrap.parentElement;
      wrap.outerHTML = steps(i);
      const action = add || !order.counts[i] ? 'add' : 'less';
      sibling.querySelector(`[data-do="${action}"]`).focus({ preventScroll: true });
    }
    refresh();
    dialog.querySelector('.dm-content').scrollTop = scroll;
  }

  dialog.setAttribute('aria-labelledby', 'dm-title');
  dialog.addEventListener('change', event => {
    if (event.target.matches('.dm-time select')) order.delay = Number(event.target.value);
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) return dialog.close();
    const button = event.target.closest('button[data-do]');
    if (!button) return;
    const action = button.dataset.do;
    switch (action) {
      case 'close': return dialog.close();
      case 'table':
      case 'pickup':
        order.mode = action;
        return render(order.page, `[data-do="${action}"]`);
      case 'category':
        order.category = button.textContent;
        return render('menu', '[data-do="category"][aria-pressed="true"]');
      case 'pay':
        order.payment = payments.indexOf(button.textContent);
        dialog.querySelectorAll('[data-do="pay"]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        return;
      case 'add':
      case 'less': return changeCount(button, action === 'add');
      case 'cart':
      case 'menu': return render(action);
      case 'confirm': return render('receipt');
      case 'restart':
        reset(order.mode);
        render('menu');
    }
  });

  dialog.addEventListener('close', () => {
    if (!dialog.open) document.documentElement.style.overflow = previousOverflow;
  });
  window.openDemo = (mode = 'table') => {
    if (dialog.open) return;
    reset(mode);
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    render('menu');
    dialog.showModal();
    dialog.querySelector('#dm-title').focus({ preventScroll: true });
  };
})();
