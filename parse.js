// Reads the HTML files of an Instagram export and counts them. Everything happens in this browser tab.
// Used by index.html as: const stats = await readExport(fileList)

// Instagram writes times in US Pacific time. Turn "Dec 23, 2026 4:07 am" into a real moment, so that
// getHours() and friends answer in the time zone of whoever opened the page.
const MONTH = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const pacific = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
const offsetAt = new Map();
function readTime(text) {
  const m = /([A-Z][a-z]{2}) (\d{1,2}), (\d{4}) (\d{1,2}):(\d\d)(?::\d\d)? ?([ap])m/.exec(text || '');
  if (!m || !(m[1] in MONTH)) return null;
  const hour = (+m[4] % 12) + (m[6] === 'p' ? 12 : 0);
  const asUtc = Date.UTC(+m[3], MONTH[m[1]], +m[2], hour, +m[5]);
  const slot = Math.floor(asUtc / 36e5);
  if (!offsetAt.has(slot)) {
    // what the clock in California shows 8 hours after that UTC reading tells us summer or winter time
    const p = Object.fromEntries(pacific.formatToParts(asUtc + 8 * 36e5).map(x => [x.type, +x.value]));
    offsetAt.set(slot, asUtc + 8 * 36e5 - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute));
  }
  return new Date(asUtc + offsetAt.get(slot));
}

const box = document.createElement('textarea');
const plain = html => { box.innerHTML = String(html).replace(/<[^>]+>/g, ''); return box.value.trim(); };
const body = html => html.slice(Math.max(0, html.indexOf('<main')));
const cell = (chunk, name) => { const m = new RegExp(`<td class="_a6_q">${name}</td><td class="_2piu _a6_r">([\\s\\S]*?)</td>`).exec(chunk); return m ? plain(m[1]) : ''; };
const field = (chunk, name) => { const m = new RegExp(`_a6_q">${name}<div><div>([\\s\\S]*?)</div>`).exec(chunk); return m ? plain(m[1]) : ''; };

// Most lists are "a block of HTML, then its date": split on the dates.
function records(html) {
  const out = [], re = /<div class="_3-94 _a6-o">([^<]*)<\/div>/g, b = body(html);
  let from = 0, m;
  while ((m = re.exec(b))) { const time = readTime(m[1]); if (time) out.push({ chunk: b.slice(from, m.index), time }); from = re.lastIndex; }
  return out;
}
const owner = chunk => cell(chunk.slice(Math.max(0, chunk.lastIndexOf('>Owner<'))), 'Username');

class Tally extends Map {
  add(key, n = 1) { if (key) this.set(key, (this.get(key) || 0) + n); }
  top(n) { return [...this].sort((a, b) => b[1] - a[1]).slice(0, n); }
}
const dayKey = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime();
const countBy = (list, fn) => { const t = new Tally(); list.forEach(x => t.add(fn(x))); return t; };

function streak(dayTally) {
  const days = [...dayTally.keys()].sort((a, b) => a - b);
  let best = { length: 0 }, start = days[0], length = 0, before;
  for (const d of days) {
    if (before && Math.round((d - before) / 864e5) === 1) length++; else { start = d; length = 1; }
    if (length > best.length) best = { length, from: new Date(start), to: new Date(d) };
    before = d;
  }
  return best;
}

const GENERIC = /^(fyp+|foryou|foryoupage|viral.*|trending.*|trend|explore.*|reels?|reelsinstagram|reelitfeelit|instareels|instagram|instagood|insta|shorts|funnyreels|love)$/;
const SKIP = new Set('the and you for that this with was are but not have your what just they from will can about there then when how out get one all its it\'s i\'m don\'t https www com http instagram reel sent attachment liked message'.split(' '));

async function readExport(fileList, progress = () => {}) {
  const files = [...fileList].map(f => ({ f, path: f.webkitRelativePath || f.name }));
  const read = async end => { const hit = files.find(x => x.path.endsWith(end)); return hit ? hit.f.text() : ''; };
  if (!files.some(x => x.path.endsWith('likes/liked_posts.html'))) {
    throw new Error(files.some(x => /liked_posts\.json$/.test(x.path))
      ? 'This export is in JSON. Ask Instagram for it again and choose HTML as the format.'
      : 'I can’t find likes/liked_posts.html in there. Pick the unzipped export folder itself, the one with start_here.html in it.');
  }
  const S = {};
  const me = body(await read('personal_information/personal_information.html'));
  S.username = field(me, 'Username'); const myName = field(me, 'Name');

  progress('Counting likes');
  let likes = records(await read('likes/liked_posts.html'));
  const end = likes.reduce((a, r) => Math.max(a, +r.time), 0), from = end - 366 * 864e5;   // the last year of whatever was exported
  const year = list => list.filter(r => +r.time >= from);
  likes = year(likes);
  const likeDays = countBy(likes, r => dayKey(r.time)), tags = new Tally(), creators = new Tally();
  let reels = 0;
  for (const { chunk } of likes) {
    if (chunk.includes('instagram.com/reel/')) reels++;
    creators.add(owner(chunk));
    const h = chunk.indexOf('>Hashtags<');
    if (h >= 0) for (const m of chunk.slice(h, Math.max(chunk.indexOf('>Owner<', h), h)).matchAll(/<div class="_a6-p">([^<]+)<\/div>/g)) { const t = plain(m[1]).toLowerCase(); if (!GENERIC.test(t) && t.length < 18) tags.add(t); }
  }
  const months = [], last = new Date(end), first = new Date(from + 864e5);
  for (let d = new Date(first.getFullYear(), first.getMonth(), 1); d <= last; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push({ at: new Date(d), n: likes.filter(r => r.time.getMonth() === d.getMonth() && r.time.getFullYear() === d.getFullYear()).length });
  const hours = Array(24).fill(0); likes.forEach(r => hours[r.time.getHours()]++);
  const [bigDay, bigN] = likeDays.top(1)[0] || [end, 0];
  S.from = likes.length ? likes[likes.length - 1].time : new Date(from); S.to = last;
  S.likes = { total: likes.length, reels, days: likeDays.size, months, hours, creators: creators.top(7), accounts: creators.size, tags: tags.top(16), streak: streak(likeDays), bigDay: new Date(bigDay), bigN };

  progress('Counting messages');
  const threads = new Map();
  for (const x of files) { const m = /messages\/inbox\/([^/]+)\/message_\d+\.html$/.exec(x.path); if (m) threads.set(m[1], [...(threads.get(m[1]) || []), x.f]); }
  const MSG = /<h2 class="_3-95 _2pim _a6-h _a6-i">([^<]*)<\/h2><div class="_3-95 _a6-p">([\s\S]*?)<\/div><div class="_3-94 _a6-o">([^<]*)<\/div><\/div>/g;
  const days = new Tally(), myDays = new Set(), words = new Tally(), reacts = new Tally(), chats = [];
  let total = 0, mine = 0, sharedByMe = 0, sharedToMe = 0;
  for (const list of threads.values()) {
    const chat = { name: '', n: 0, days: new Set(), people: new Set() };
    for (const f of list) {
      const html = await f.text(); chat.name ||= plain((/<title>([\s\S]*?)<\/title>/.exec(html) || [])[1] || '');
      for (const m of body(html).matchAll(MSG)) {
        const t = readTime(m[3]); if (!t || +t < from) continue;
        const who = plain(m[1]), isMe = who === myName, share = m[2].includes('sent an attachment') || /instagram\.com\/(reel|p|stories)\//.test(m[2]), k = dayKey(t);
        chat.n++; total++; days.add(k); chat.days.add(k); if (!isMe) chat.people.add(who);
        if (isMe) { mine++; myDays.add(k); }
        if (share) isMe ? sharedByMe++ : sharedToMe++;
        for (const r of m[2].matchAll(/<li><span>([\s\S]*?)<\/span><\/li>/g)) { const s = plain(r[1]); if (myName && s.endsWith(myName)) reacts.add(s.slice(0, -myName.length).trim()); }
        if (isMe && !share) for (const w of plain(m[2].replace(/<ul class="_a6-q">[\s\S]*?<\/ul>/g, '').replace(/<\/div>/g, ' ')).toLowerCase().match(/[\p{L}\p{M}']{3,}/gu) || []) if (!SKIP.has(w)) words.add(w);
      }
    }
    if (chat.n) chats.push(chat);
  }
  chats.sort((a, b) => b.n - a.n);
  S.dm = { total, mine, sharedByMe, sharedToMe, chats: chats.slice(0, 7).map(c => ({ name: c.name, n: c.n, days: c.days.size, group: c.people.size > 1 })), threads: chats.length, days: days.size, myDays: myDays.size, loudest: days.top(1)[0], words: words.top(9), reacts: reacts.top(4) };

  progress('Counting stories and comments');
  const own = year(records(await read('media/stories.html'))), ownDays = countBy(own, r => dayKey(r.time));
  S.stories = { total: own.length, days: ownDays.size, videos: own.filter(r => r.chunk.includes('.mp4')).length, best: ownDays.top(1)[0] };
  const liked = year(records(await read('story_interactions/story_likes.html'))), who = countBy(liked, r => owner(r.chunk));
  S.storyLikes = { total: liked.length, people: who.size, top: who.top(6) };
  const comments = body(await read('comments/post_comments_1.html')).split('Comment<div><div>').slice(1).map(c => ({ text: plain(c.slice(0, c.indexOf('</div>'))), time: readTime(c) })).filter(c => c.time && +c.time >= from && c.text);
  S.comments = { total: comments.length, length: Math.round(comments.reduce((a, c) => a + [...c.text].length, 0) / (comments.length || 1)), top: countBy(comments.filter(c => c.text.length < 16), c => c.text.toLowerCase()).top(6) };

  const saved = year(records(await read('saved/saved_posts.html')));
  const cols = body(await read('saved/saved_collections.html')).split(/<td class="_a6_q">Name<\/td>(?=<td class="_2piu _a6_r">[^<]*<\/td><\/tr><tr><td class="_a6_q">Type<)/).slice(1).map(c => [plain(c.slice(0, c.indexOf('</td>'))), (c.match(/<a target="_blank" href="https:\/\/www\.instagram\.com\//g) || []).length]);
  S.saves = { total: saved.length, collections: cols.filter(c => c[1]).sort((a, b) => b[1] - a[1]).slice(0, 5) };
  return S;
}
