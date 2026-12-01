/* @ds-bundle: {"format":4,"namespace":"Kanima","components":[{"name":"Button"},{"name":"Field"},{"name":"Badge"},{"name":"Notice"},{"name":"Card"},{"name":"Table"},{"name":"Modal"},{"name":"Toast"},{"name":"AulaChip"},{"name":"NavItem"},{"name":"ActionRow"},{"name":"Steps"},{"name":"SaldoBox"}]} */
(function () {
  var React = window.React, h = React.createElement;
  function cx() { var a = []; for (var i = 0; i < arguments.length; i++) if (arguments[i]) a.push(arguments[i]); return a.join(' '); }
  function num(n) { return String(n).replace('.', ','); }

  function Button(p) {
    return h('button', {
      type: p.type || 'button', disabled: p.disabled, onClick: p.onClick,
      className: cx('kn-btn', p.variant && 'kn-btn--' + p.variant, p.size === 'sm' && 'kn-btn--sm', p.block && 'kn-btn--block')
    }, p.children);
  }

  function Field(p) {
    var id = p.id || ('kn-' + String(p.label || 'campo').replace(/\W+/g, '-').toLowerCase());
    var common = { id: id, className: 'kn-input', placeholder: p.placeholder, disabled: p.disabled, 'aria-invalid': p.error ? 'true' : undefined };
    if (p.value !== undefined) { common.value = p.value; common.onChange = p.onChange || function () {}; } else if (p.defaultValue !== undefined) { common.defaultValue = p.defaultValue; }
    var control;
    if (p.as === 'textarea') control = h('textarea', common);
    else if (p.as === 'select') control = h('select', common, (p.options || []).map(function (o) {
      var v = typeof o === 'string' ? o : o.value, l = typeof o === 'string' ? o : o.label;
      return h('option', { key: v, value: v }, l);
    }));
    else { common.type = p.type || 'text'; control = h('input', common); }
    return h('div', { className: 'kn-field' },
      p.label && h('label', { htmlFor: id, className: 'kn-label' }, p.label),
      control,
      p.error ? h('div', { className: 'kn-fb kn-fb--error', role: 'alert' }, p.error) : p.hint && h('div', { className: 'kn-fb' }, p.hint));
  }

  function Check(p) {
    return h('label', { className: 'kn-check' },
      h('input', { type: 'checkbox', checked: p.checked, defaultChecked: p.defaultChecked, onChange: p.onChange || function () {} }),
      p.children);
  }

  function Badge(p) { return h('span', { className: cx('kn-badge', 'kn-badge--' + (p.tone || 'neutral')) }, p.children); }

  function SaldoBadge(p) {
    var limit = p.limit === undefined ? 1 : p.limit, v = p.value;
    var tone = v < 0 ? 'danger' : v < limit ? 'warn' : 'ok';
    var word = v < 0 ? 'Saldo negativo' : v < limit ? 'Saldo baixo' : 'Saldo em dia';
    return h('span', { className: cx('kn-sbadge', 'kn-badge--' + tone), title: word, 'aria-label': word + ': ' + num(v) + ' crédito(s)' }, num(v));
  }

  function Notice(p) {
    return h('div', { className: cx('kn-notice', 'kn-notice--' + (p.tone || 'info')), role: p.tone === 'danger' ? 'alert' : undefined },
      h('div', { className: 'kn-notice__text' }, p.children), p.action);
  }

  function Card(p) { return h('div', { className: cx('kn-card', p.flush && 'kn-card--flush') }, p.title && h('h2', { className: 'kn-card__title' }, p.title), p.children); }

  function Table(p) {
    return h('table', { className: 'kn-table' },
      h('thead', null, h('tr', null, p.columns.map(function (c) { return h('th', { key: c.key, className: c.align === 'right' ? 'kn-r' : undefined }, c.label); }))),
      h('tbody', null, p.rows.map(function (r, i) {
        return h('tr', { key: i, className: p.onRowClick ? 'kn-click' : undefined, onClick: p.onRowClick ? function () { p.onRowClick(r); } : undefined },
          p.columns.map(function (c) { return h('td', { key: c.key, className: c.align === 'right' ? 'kn-r' : undefined }, r[c.key]); }));
      })));
  }

  function Modal(p) {
    return h('div', { className: cx('kn-ov', p.inline && 'kn-ov--inline') },
      h('div', { className: 'kn-modal', role: 'dialog', 'aria-modal': p.inline ? undefined : 'true', 'aria-label': p.title },
        h('h3', { className: 'kn-modal__title' }, p.title),
        p.subtitle && h('div', { className: 'kn-modal__sub' }, p.subtitle),
        p.children,
        p.footer && h('div', { className: 'kn-modal__foot' }, p.footer)));
  }

  function Toast(p) { return h('div', { className: 'kn-toast', role: 'status' }, p.children); }

  function AulaChip(p) {
    var n = p.color || 1;
    return h('button', {
      type: 'button', onClick: p.onClick,
      className: cx('kn-chip', 'kn-chip--' + (p.status || 'agendada'), p.pending && 'kn-chip--pending'),
      style: { '--c': 'var(--aluno-' + n + ')', '--cs': 'var(--aluno-' + n + '-soft)' }
    }, h('span', { className: 'kn-chip__time' }, (p.pending ? '⏳ ' : '') + p.time), p.name + (p.detail ? ' · ' + p.detail : ''));
  }

  function NavItem(p) {
    return h('a', { className: cx('kn-nav', p.active && 'kn-nav--active'), onClick: p.onClick, 'aria-current': p.active ? 'page' : undefined },
      p.children, p.badge ? h('span', { className: 'kn-count' }, p.badge) : null);
  }

  function ActionRow(p) {
    return h('div', { className: cx('kn-action', 'kn-action--' + (p.tone || 'pending')) },
      h('div', { className: 'kn-action__main' },
        p.badge && h(Badge, { tone: p.tone === 'danger' ? 'danger' : p.tone === 'info' ? 'info' : 'warn' }, p.badge),
        h('div', { className: 'kn-action__title' }, p.title),
        p.meta && h('div', { className: 'kn-action__meta' }, p.meta)),
      h('div', { className: 'kn-action__acts' }, p.children));
  }

  function Progress(p) {
    return h('div', { className: 'kn-prog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(p.value * 100) },
      h('i', { style: { width: Math.round(p.value * 100) + '%' } }));
  }

  function Steps(p) {
    var done = p.steps.filter(function (s) { return s.done; }).length;
    return h('div', { className: 'kn-steps' },
      h(Progress, { value: done / p.steps.length }),
      p.steps.map(function (s, i) {
        return h('div', { key: i, className: cx('kn-step', s.done && 'kn-step--done') },
          h('span', { className: 'kn-step__dot', 'aria-hidden': 'true' }, s.done ? '✓' : ''),
          h('div', { className: 'kn-step__tx' }, s.title, h('small', null, s.description)),
          s.done ? h('span', { className: 'kn-step__ok' }, 'Feito') : s.action);
      }));
  }

  function SaldoBox(p) {
    var v = p.value, limit = p.limit === undefined ? 1 : p.limit;
    var tone = v < 0 ? 'danger' : v < limit ? 'warn' : 'ok';
    return h('div', { className: cx('kn-saldo', 'kn-saldo--' + tone) },
      h('small', null, 'Saldo'), h('div', { className: 'kn-saldo__n' }, num(v)),
      h('small', null, 'crédito(s)' + (v < 0 ? ' · devendo aulas' : v < limit ? ' · abaixo do limite' : '')), p.children);
  }

  window.Kanima = { Button: Button, Field: Field, Check: Check, Badge: Badge, SaldoBadge: SaldoBadge, Notice: Notice, Card: Card, Table: Table, Modal: Modal, Toast: Toast, AulaChip: AulaChip, NavItem: NavItem, ActionRow: ActionRow, Progress: Progress, Steps: Steps, SaldoBox: SaldoBox };
})();
