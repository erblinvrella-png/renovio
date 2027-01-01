/* SAMPLE BEHAVIOUR: lets the invented people say yes and write back, so the app can be tried alone.
   With real members this file goes away and the same events come from the server. */
(() => {
  'use strict';
  const App = window.App, R = window.Rules;
  const queue = () => App.state.pending;
  const plain = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const later = (id, ms, kind, text) => { queue().push({ id, at: App.now() + ms, kind, text }); App.save(); };

  App.sim = {
    /* you sent someone a match who hasn't decided yet */
    sent(id) { const p = App.people[id]; if (p.yes) later(id, p.yes * 1000, 'yes'); },
    forget(id) { App.state.pending = queue().filter((q) => q.id !== id); },
    /* you wrote something */
    answer(id, text) {
      if (queue().some((q) => q.id === id && q.kind === 'msg')) return;
      const p = App.people[id], x = App.say(p), lines = x.replies, at = App.state.line[id];
      let n = at == null ? (plain(text) === plain(x.ask) ? 0 : -1) : at, out;
      /* the first scripted line answers the suggested question, so steer towards it */
      if (at == null && n < 0) out = App.t('chat_nudge', { name: App.me().name, ask: x.ask });
      else { n = Math.max(0, n); if (n > lines.length) return; out = n === lines.length ? App.t('out_of_lines') : lines[n]; n++; }
      App.state.line[id] = n;
      later(id, 1500 + Math.min(2600, out.length * 26), 'msg', out);
    },
    typing(id) { return queue().some((q) => q.id === id && q.kind === 'msg' && q.at - App.now() < 2700); },
    tick() {
      const now = App.now(), due = queue().filter((q) => q.at <= now);
      if (!due.length) return;
      App.state.pending = queue().filter((q) => q.at > now);
      due.forEach((q) => {
        const p = App.people[q.id];
        if (q.kind === 'yes' && R.accept(App.state, q.id, now)) {
          App.save(); App.refresh();
          App.toast(App.t('said_yes', { name: p.name }), { person: p, ms: 5200, tap: () => App.match(p) });
          App.buzz(20);
          /* some people write first */
          if (p.yes < 9) {
            const both = R.shared(App.me().tags, p.tags)[0], me = App.me().name;
            later(q.id, 9000, 'msg', (both ? App.t('chat_open_2', { tag: App.tagIn(both) }) : App.t('chat_open_3', { name: me })));
          }
        }
        if (q.kind === 'msg' && R.say(App.state, q.id, 'them', q.text, now)) {
          if (App.openChat === q.id) R.read(App.state, q.id);
          else App.toast(`${p.name}: ${q.text}`.slice(0, 90), { person: p, ms: 4600, tap: () => App.chat(p.id) });
          App.save(); App.refresh(q.id);
        }
      });
    }
  };
})();
