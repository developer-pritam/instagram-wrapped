// Turns the numbers from parse.js into the cards. Add, drop or reword a card here.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => Number(n || 0).toLocaleString();
const pct = (a, b) => Math.round(a / (b || 1) * 100);
const day = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
const hour = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
const plural = (n, word) => `${fmt(n)} ${word}${n === 1 ? '' : 's'}`;

const bars = (list, small) => { const max = Math.max(...list.map(x => x.n), 1); let done; return `<div class="chart${small ? ' hours' : ''}">${list.map((x, i) => { const top = x.n === max && !done && (done = true); return `<div class="c${top ? ' pk' : ''}">${!small || top ? `<span class="v">${fmt(x.n)}</span>` : ''}<div class="b" style="--h:${(x.n / max).toFixed(4)};--i:${i}"></div><span class="l">${x.label}</span></div>`; }).join('')}</div>`; };
// rows: [name, count, badge]. Names carry class "nm" so the hide-names button can blur them.
const rows = (list, mine = []) => { const max = list[0]?.[1] || 1; return `<div class="rows">${list.map(([name, n, badge], i) => `<div class="row rv"><span class="n">${i + 1}</span><span class="who"><span class="${mine.includes(name) ? '' : 'nm'}">${esc(name)}</span>${badge ? `<small>${badge}</small>` : ''}</span><span class="ct">${fmt(n)}</span><span class="track"></span><span class="bar" style="width:${(n / max * 100).toFixed(1)}%;--i:${i}"></span></div>`).join('')}</div>`; };
const cloud = (list, lo, hi) => { const max = list[0]?.[1] || 1, min = list.at(-1)?.[1] || 0; return `<div class="cloud">${list.map(([w, n]) => `<span class="pop" style="font-size:calc(var(--u)*var(--cs)*${(lo + (hi - lo) * Math.sqrt((n - min) / (max - min || 1))).toFixed(1)})">${esc(w)}<sup>${fmt(n)}</sup></span>`).join('')}</div>`; };
const tile = (big, small, fill, cls = 'rv') => `<div class="tile ${fill ? 'fill ' : ''}${cls}"><b>${big}</b><span>${small}</span></div>`;
const card = (theme, kick, o) => `<section class="s t-${theme} ${o.cls || ''}" ${o.tick ? `data-tick="${esc(o.tick)}"` : ''} ${o.stk ? `data-stk="${esc(o.stk)}"` : ''} ${o.fx ? `data-fx="${o.fx}"` : ''}><div class="hd"><div class="kick rv">${kick}</div>${o.hd || ''}</div><div class="viz">${o.viz || ''}</div><div class="ft">${o.ft ? `<p class="${o.small ? 'note ' : ''}rv">${o.ft}</p>` : ''}${o.end || ''}</div></section>`;

function persona(S, peak) {
  const shared = S.dm.sharedByMe + S.dm.sharedToMe;
  if (S.dm.total > 500 && shared / S.dm.total > .25) return ['Reel Courier', 'You treat the DM inbox as a delivery route.'];
  if (S.dm.total > S.likes.total * 2) return ['Group Chat Regular', 'You come for the posts and stay for the chat.'];
  if (S.stories.total > 300) return ['Story Machine', 'If it happened, it is on your story.'];
  if (S.likes.total > 5000) return ['Double-Tapper', 'You like first and think later.'];
  if (S.comments.total > 300) return ['Comment Regular', 'You always have something to say.'];
  return ['Quiet Scroller', 'You see everything and say very little.'];
}

// The numbers on the shareable picture. No other accounts and no chat names.
function summary(S) {
  const L = S.likes, [title, line] = persona(S);
  return { site: 'Instagram Wrapped', who: '@' + S.username, when: String(S.to.getFullYear()), title: `The ${hour(L.hours.indexOf(Math.max(...L.hours)))} ${title}`, line, link: 'github.com/developer-pritam/instagram-wrapped',
    stats: [[fmt(L.total), 'likes'], [fmt(S.dm.total), 'DMs'], [fmt(L.streak.length), 'day like streak'], [fmt(S.stories.total), 'stories'], [fmt(S.comments.total), 'comments'], [fmt(S.saves.total), 'saves']],
    chart: { label: 'Likes by hour', list: L.hours.map((n, i) => ({ n, label: i % 6 ? '' : hour(i) })) } };
}

function buildCards(S) {
  const L = S.likes, M = S.dm, year = S.to.getFullYear(), out = [];
  const span = Math.max(1, Math.round((S.to - S.from) / 864e5) + 1);
  const peakHour = L.hours.indexOf(Math.max(...L.hours)), peakMonth = L.months.reduce((a, b) => b.n > a.n ? b : a, L.months[0]);
  const monthName = d => d.toLocaleDateString(undefined, { month: 'long' });
  const night = [22, 23, 0, 1].reduce((a, h) => a + L.hours[h], 0), dawn = [3, 4, 5, 6].reduce((a, h) => a + L.hours[h], 0);
  const add = (...a) => out.push(card(...a));

  add('tomato', 'Your year on Instagram', { cls: 's-cover', tick: `${year} Wrapped ✦ ${S.username} ✦`,
    hd: `<div><div class="yr" aria-label="${year}">${[...String(year)].map(d => `<span>${d}</span>`).join('')}</div><h1>Wrapped</h1></div>`,
    viz: '<button class="cta" id="start">Play my year</button>', ft: `Counted from your own data export. <b>${day(S.from)} ${S.from.getFullYear()} to ${day(S.to)} ${year}</b>.` });
  add('ink', 'Likes', { tick: 'Double tap ♥ Double tap ♥', stk: `${pct(L.reels, L.total)}%|Reels`, fx: 'hearts', hd: '<h2>You double-tapped</h2>',
    viz: `<div class="big" data-n="${L.total}">${fmt(L.total)}</div><h2>times.</h2>`, ft: `About <b>${fmt(Math.round(L.total / span))} a day</b>. You liked something on <b>${fmt(L.days)} of ${span} days</b>.` });
  if (peakMonth) add('cobalt', 'Likes by month', { tick: `${L.streak.length} day streak ✦`, stk: `${L.streak.length}|days`, hd: `<h2>${monthName(peakMonth.at)} was <em>peak scroll.</em></h2>`,
    viz: bars(L.months.map(m => ({ n: m.n, label: monthName(m.at)[0] }))), ft: `Your longest like streak was <b>${plural(L.streak.length, 'day')}</b>${L.streak.from ? `, from ${day(L.streak.from)} to ${day(L.streak.to)}` : ''}. Your biggest day was <b>${day(L.bigDay)}</b>, with ${fmt(L.bigN)}.` });
  add('night', 'Likes by hour', { tick: peakHour >= 20 || peakHour < 5 ? 'Night owl ☾ Night owl ☾' : 'Daylight ☀ Daylight ☀', fx: 'clock', hd: `<h2><em>${hour(peakHour)}</em> is your hour.</h2>`,
    viz: bars(L.hours.map((n, i) => ({ n, label: i % 6 ? '' : hour(i).replace(' ', '').replace('m', '') })), true), ft: `<b>${pct(night, L.total)}%</b> of your likes landed between 10 pm and 2 am. Between 3 and 7 am you liked <b>${fmt(dawn)}</b> things.` });
  if (L.creators.length > 2) add('sun', 'Most-liked accounts', { tick: 'Biggest fan ★ Biggest fan ★', hd: '<h2>The accounts you <em>can’t resist.</em></h2>', viz: rows(L.creators.map(([u, n]) => [u, n, u === S.username ? 'you' : '']), [S.username]), small: 1, ft: `Your likes went to ${fmt(L.accounts)} different accounts.` });
  if (L.tags.length > 4) add('mint', 'Hashtags on what you liked', { tick: L.tags.slice(0, 5).map(t => '#' + t[0]).join(' '), hd: '<h2>Your feed, <em>by flavour.</em></h2>', viz: cloud(L.tags, 7, 18), small: 1, ft: 'Counts are liked posts with that tag. Generic ones like #fyp and #viral are left out.' });
  if (M.total) {
    const shared = M.sharedByMe + M.sharedToMe;
    add('rose', 'Direct messages', { tick: 'Seen ✓✓ Typing… Seen ✓✓ Typing…', fx: 'planes', hd: `<div class="big m" data-n="${M.total}">${fmt(M.total)}</div><h2>messages across ${plural(M.threads, 'chat')}.</h2>`,
      viz: `<div class="split rv"><span class="a" style="width:${Math.min(75, Math.max(25, pct(M.mine, M.total)))}%">You ${fmt(M.mine)}</span><span class="b">Them ${fmt(M.total - M.mine)}</span></div><div class="tiles">${tile(fmt(M.days), `of ${span} days had a live chat`)}${tile(fmt(M.loudest[1]), `messages on ${day(M.loudest[0])}, the loudest day`, 1)}</div>`, ft: `You sent a message on <b>${plural(M.myDays, 'day')}</b> of the year.` });
    if (shared > 20) add('ink', 'Shared in DMs', { cls: 'rosy', tick: 'Sent you a reel ➤ Sent you a reel ➤', fx: 'planes', hd: `<div class="big m" data-n="${shared}">${fmt(shared)}</div><h2>reels and posts passed through your inbox.</h2>`, viz: `<div class="tiles">${tile(fmt(M.sharedByMe), 'you sent')}${tile(fmt(M.sharedToMe), 'sent to you', 1)}</div>`, ft: `<b>${pct(shared, M.total)}%</b> of everything in your DMs was a share.` });
    if (M.chats.length > 2) add('cobalt', 'Top chats', { tick: `${fmt(M.chats[0].n)} messages ✦`, hd: `<h2>${M.chats[0].n > M.total * .35 ? 'One chat <em>ran the year.</em>' : 'Who you <em>talked to.</em>'}</h2>`, viz: rows(M.chats.map(c => [c.name, c.n, c.group ? 'group' : ''])), small: 1, ft: `Your top chat was active on ${plural(M.chats[0].days, 'day')} of the year.` });
    if (M.words.length > 4) add('sun', 'How you text', { tick: M.words.slice(0, 5).map(w => w[0]).join(' ✦ ') + ' ✦', hd: '<h2>Your DM <em>vocabulary.</em></h2>', viz: cloud(M.words, 9, 24) + (M.reacts.length ? `<div class="react rv">${M.reacts.map(([e, n], i) => `<span><em style="--dl:${i * .3}s">${esc(e)}</em>${fmt(n)}</span>`).join('')}</div>` : ''), small: 1, ft: 'The words you typed most, and the reactions you gave.' });
  }
  if (S.stories.total) add('ink', 'Your stories', { tick: 'Your story ✦ Your story ✦', hd: `<div class="big" data-n="${S.stories.total}">${fmt(S.stories.total)}</div><h2>stories, posted on ${plural(S.stories.days, 'day')}.</h2>`, viz: `<div class="tiles">${tile(fmt(S.stories.videos), 'videos')}${tile(fmt(S.stories.best[1]), `in one day, on ${day(S.stories.best[0])}`, 1)}</div>` });
  if (S.storyLikes.top.length > 2) add('tomato', 'Other people’s stories', { tick: 'Story liked ♥ Story liked ♥', fx: 'rings', hd: `<h2>${fmt(S.storyLikes.total)} story likes, <em>${plural(S.storyLikes.people, 'person').replace('persons', 'people')}.</em></h2>`, viz: rows(S.storyLikes.top) });
  if (S.comments.top.length > 2) add('mint', 'Comments', { tick: S.comments.top.map(c => c[0]).join(' ✦ ') + ' ✦', hd: `<h2>${plural(S.comments.total, 'comment')}. Average length: <em>${S.comments.length} characters.</em></h2>`, viz: cloud(S.comments.top, 10, 26), small: 1, ft: 'The comments you left most often.' });
  if (S.saves.collections.length > 1) add('paper', 'Saves', { tick: S.saves.collections.map(c => c[0]).join(' ✦ ') + ' ✦', hd: `<h2>${plural(S.saves.total, 'save')} for <em>later.</em></h2>`, viz: rows(S.saves.collections, S.saves.collections.map(c => c[0])), small: 1, ft: 'Your collections, by size.' });
  const [title, line] = persona(S);
  add('tomato', `Your ${year} Instagram persona`, { cls: 's-end', tick: `That's a wrap ✦ ${year} ✦`, hd: `<h2>The ${hour(peakHour)} ${title}</h2><p class="rv">${line}</p>`,
    viz: `<div class="tiles">${tile(fmt(L.total), 'likes', 1, 'pop')}${tile(fmt(M.total), 'DMs', 1, 'pop')}${tile(fmt(S.stories.total), 'stories', 0, 'pop')}${tile(fmt(L.streak.length), 'day like streak', 0, 'pop')}</div>` });
  return out.join('');
}

// Made-up numbers, so the page has something to show before you pick your own export.
function demo() {
  const to = new Date(2026, 11, 23), from = new Date(2025, 11, 24), m = [40, 310, 280, 350, 260, 420, 390, 510, 640, 580, 470, 530, 400];
  return { username: 'your_name', from, to,
    likes: { total: 5180, reels: 4660, days: 301, months: m.map((n, i) => ({ n, at: new Date(2025, 11 + i, 1) })), hours: [310, 160, 70, 20, 8, 10, 40, 90, 150, 170, 190, 220, 300, 280, 240, 230, 250, 260, 280, 340, 420, 500, 470, 172], creators: [['sunday.sketches', 88], ['tinykitchen', 71], ['trailnotes', 60], ['deskplants', 44], ['nightbus.films', 39], ['paperplanes', 31], ['oldmaps', 28]], accounts: 3904, tags: [['travel', 190], ['food', 171], ['funny', 160], ['design', 120], ['cats', 98], ['coding', 90], ['hiking', 77], ['music', 70], ['art', 61], ['space', 52]], streak: { length: 46, from: new Date(2026, 6, 3), to: new Date(2026, 7, 17) }, bigDay: new Date(2026, 7, 8), bigN: 74 },
    dm: { total: 8240, mine: 3910, sharedByMe: 1120, sharedToMe: 1680, chats: [['Best friend', 3100, 280], ['Weekend plans', 1900, 190, 1], ['Sister', 1240, 160], ['Flatmates', 700, 120, 1], ['Work people', 410, 80, 1]].map(([name, n, days, group]) => ({ name, n, days, group })), threads: 63, days: 331, myDays: 290, loudest: [+new Date(2026, 4, 9), 214], words: [['haha', 410], ['okay', 320], ['wait', 260], ['nice', 210], ['tomorrow', 140], ['coffee', 120], ['same', 90]], reacts: [['😂', 380], ['❤️', 240], ['😮', 60], ['👏', 41]] },
    stories: { total: 146, days: 88, videos: 101, best: [+new Date(2026, 9, 2), 9] }, storyLikes: { total: 270, people: 52, top: [['tinykitchen', 40], ['trailnotes', 31], ['oldmaps', 22], ['deskplants', 18]] },
    comments: { total: 122, length: 17, top: [['😂', 20], ['so good', 14], ['link?', 9], ['recipe?', 7], ['🔥', 6]] }, saves: { total: 94, collections: [['Recipes', 41], ['Trips', 27], ['Flat ideas', 15], ['Films', 11]] } };
}
