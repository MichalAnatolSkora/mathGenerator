/**
 * On phones the settings card of a game (`.card.settings`) is folded to one line that says what is chosen
 * ("⚙️ Full hours · … Change"), so the task itself is on the first screen. Wider screens show the card as before.
 * Load after i18n.js, below the card. The line reads the pressed buttons of the card, so a game does nothing more;
 * a child of the card marked data-fold-keep (e.g. the choice of the mode) stays visible above the line.
 */
(() => {
  const CHANGE = { pl: 'Zmień', en: 'Change', uk: 'Змінити', vi: 'Thay đổi', fr: 'Modifier', it: 'Cambia', es: 'Cambiar' };
  const css = document.createElement('style');
  css.textContent = `
    .fold-btn{display:none;}
    @media (max-width:640px){
      .settings.folded > :not(.fold-btn):not([data-fold-keep]){display:none !important;}
      .fold-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:4px 2px;border:0;background:none;color:inherit;font:inherit;font-size:14.5px;text-align:left;cursor:pointer;}
      .settings.folded{padding-top:6px !important;padding-bottom:6px !important;}
      [data-fold-keep] + .fold-btn{margin-top:4px;}
      .fold-btn .fold-now{flex:1;min-width:0;font-weight:600;}
      .fold-btn .fold-change{flex:none;font-weight:700;color:var(--accent,#4f5bd5);}
    }`;
  document.head.appendChild(css);

  document.querySelectorAll('.card.settings').forEach(card => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'fold-btn';
    const now = document.createElement('span'), change = document.createElement('span');
    now.className = 'fold-now'; change.className = 'fold-change';
    btn.append(now, change);
    const kept = card.querySelectorAll(':scope > [data-fold-keep]');
    if (kept.length) kept[kept.length - 1].after(btn); else card.prepend(btn);

    function paint() {
      const open = !card.classList.contains('folded');
      const picked = [...card.querySelectorAll('[aria-pressed="true"]')].filter(b => !b.closest('[hidden]') && !b.closest('[data-fold-keep]'));
      const text = '⚙️ ' + picked.map(b => b.textContent.trim()).join(' · ');
      const word = `${CHANGE[I18N.get()] || CHANGE.en} ${open ? '▴' : '▾'}`;
      if (now.textContent !== text) now.textContent = text;
      if (change.textContent !== word) change.textContent = word;
      btn.setAttribute('aria-expanded', String(open));
    }
    btn.addEventListener('click', () => { card.classList.toggle('folded'); paint(); });
    card.classList.add('folded');
    // the games redraw their buttons after every choice and language change
    new MutationObserver(paint).observe(card, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'] });
    I18N.onChange(paint);
    paint();
  });
})();
