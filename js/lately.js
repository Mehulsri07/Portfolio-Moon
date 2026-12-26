// js/lately.js
// Fills "Lately on GitHub" with the newest merged pull request from each of the last four repos.
// The list in the HTML stays if the request fails or GitHub's rate limit is hit.
(async function () {
  const list = document.getElementById('lately');
  if (!list) return;
  const url = 'https://api.github.com/search/issues?q=author:Mehulsri07+type:pr+is:merged+is:public&sort=updated&per_page=40';
  try {
    let items;
    try { items = JSON.parse(sessionStorage.getItem('lately')); } catch (e) { /* storage blocked: just fetch */ }
    if (!items) {
      const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return;
      const seen = new Set(['Mehulsri07']); // skip the profile repo
      items = (await res.json()).items
        .map((p) => ({ repo: p.repository_url.split('/').pop(), title: p.title, date: p.pull_request.merged_at, url: p.html_url }))
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter((p) => !seen.has(p.repo) && seen.add(p.repo))
        .slice(0, 4);
      try { sessionStorage.setItem('lately', JSON.stringify(items)); } catch (e) { /* ignore */ }
    }
    if (items.length < 4) return;
    list.replaceChildren(...items.map((p) => {
      const li = document.createElement('li');
      const add = (tag, text) => { const el = document.createElement(tag); el.textContent = text; li.append(el); return el; };
      add('b', p.repo);
      const link = document.createElement('a');
      link.href = p.url; link.textContent = p.title;
      add('span', '').append(link);
      add('time', new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })).dateTime = p.date.slice(0, 10);
      return li;
    }));
  } catch (e) { /* keep the static list */ }
})();
