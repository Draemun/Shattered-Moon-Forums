function boardStats(board, threads) {
  const own = threads.filter(t => t.board === board.slug)
  const posts = own.reduce((sum, t) => sum + 1 + (Number(t.replies) || 0), 0)
  const last = sortThreads(own.map(t => ({ ...t, pinned: false })))[0] ?? null
  return { threads: own.length, posts, last }
}

function lastPostCell(thread, profiles) {
  if (!thread) return '<span class="smallfont">Never</span>'
  return `<div class="smallfont">
    <a href="#thread/${esc(thread.id)}"><b>${esc(shorten(thread.title, 28))}</b></a><br>
    by ${userLink(profiles, thread.lastAuthor ?? thread.author)}<br>
    ${formatDate(thread.lastDate ?? thread.date)}
  </div>`
}

function boardRow(board, threads, profiles, alt) {
  const stats = boardStats(board, threads)
  return `<tr>
    <td class="${alt ? 'alt2' : 'alt1'} board-icon"><div class="folder${board.archived ? ' folder-locked' : stats.threads ? ' folder-new' : ''}"></div></td>
    <td class="${alt ? 'alt2' : 'alt1'} board-name">
      <a href="#board/${esc(board.slug)}"><b>${esc(board.title)}</b></a>${board.archived ? ' <span class="archived-tag">[Archived]</span>' : ''}
      ${board.description ? `<div class="smallfont">${esc(board.description)}</div>` : ''}
    </td>
    <td class="${alt ? 'alt1' : 'alt2'} num col-threads">${stats.threads}</td>
    <td class="${alt ? 'alt2' : 'alt1'} num col-posts">${stats.posts}</td>
    <td class="${alt ? 'alt1' : 'alt2'} col-last">${lastPostCell(stats.last, profiles)}</td>
  </tr>`
}

function categoryTable(title, boards, threads, profiles) {
  return `<table class="tborder forum-table" cellspacing="1" cellpadding="0">
    <tr><td class="tcat" colspan="5">${esc(title)}</td></tr>
    <tr class="thead">
      <td colspan="2">Forum</td>
      <td class="num col-threads">Threads</td>
      <td class="num col-posts">Posts</td>
      <td class="col-last">Last Post</td>
    </tr>
    ${boards.map((b, i) => boardRow(b, threads, profiles, i % 2 === 1)).join('')}
  </table>`
}

function noticeBox(site) {
  if (!site.notice) return ''
  return `<table class="tborder notice-box" cellspacing="1" cellpadding="0">
    <tr><td class="tcat">${esc(site.noticeTitle ?? 'Announcement')}</td></tr>
    <tr><td class="alt1 notice-cell">${renderTrusted(site.notice)}</td></tr>
  </table>`
}

function statsBox(site, profiles, threads) {
  const posts = threads.reduce((sum, t) => sum + 1 + (Number(t.replies) || 0), 0)
  const newest = [...profiles].sort((a, b) => String(b.joined ?? '').localeCompare(String(a.joined ?? '')))[0]
  return `<table class="tborder stats-box" cellspacing="1" cellpadding="0">
    <tr><td class="tcat">${esc(site.title ?? 'Forums')} Statistics</td></tr>
    <tr><td class="alt1 smallfont">
      Threads: <b>${threads.length}</b>, Posts: <b>${posts}</b>, Members: <b>${profiles.length}</b>
      ${newest ? `<br>Welcome to our newest member, ${profileLink(newest, esc(newest.username), 'username')}` : ''}
    </td></tr>
  </table>`
}

function homeView({ site, boards, profiles, threads }) {
  const groups = []
  for (const board of boards) {
    const name = board.category ?? 'Forums'
    const group = groups.find(g => g.name === name) ?? groups[groups.push({ name, boards: [] }) - 1]
    group.boards.push(board)
  }
  return `${noticeBox(site)}
    ${groups.map(g => categoryTable(g.name, g.boards, threads, profiles)).join('')}
    ${statsBox(site, profiles, threads)}`
}

function threadRow(thread, profiles, alt, locked = false) {
  const a = alt ? 'alt2' : 'alt1'
  const b = alt ? 'alt1' : 'alt2'
  return `<tr>
    <td class="${a} board-icon"><div class="folder${locked ? ' folder-locked' : thread.pinned ? ' folder-sticky' : ''}"></div></td>
    <td class="${b} thread-name">
      ${thread.pinned ? '<span class="sticky-tag">Sticky:</span> ' : ''}<a href="#thread/${esc(thread.id)}"${thread.corrupted ? ' class="title-corrupt"' : ''}><b>${esc(thread.title)}</b></a>
      <div class="smallfont">${userLink(profiles, thread.author)}</div>
    </td>
    <td class="${a} col-last"><div class="smallfont">${thread.lastDate || thread.date ? formatDate(thread.lastDate ?? thread.date) : '????/??/??'}<br>by ${userLink(profiles, thread.lastAuthor ?? thread.author)}</div></td>
    <td class="${b} num col-replies">${Number(thread.replies) || 0}</td>
    <td class="${a} num col-rating">${rating(thread.agree, thread.disagree)}</td>
  </tr>`
}

function boardView({ board, profiles, threads }) {
  const own = sortThreads(threads.filter(t => t.board === board.slug))
  return `${crumbs([['Home', '#home'], [board.title]])}
    <table class="tborder forum-table" cellspacing="1" cellpadding="0">
      <tr><td class="tcat" colspan="5">${esc(board.title)}${board.description ? `<span class="tcat-sub"> - ${esc(board.description)}</span>` : ''}</td></tr>
      <tr class="thead">
        <td colspan="2">Thread / Thread Starter</td>
        <td class="col-last">Last Post</td>
        <td class="num col-replies">Replies</td>
        <td class="num col-rating">Rating</td>
      </tr>
      ${board.archived ? '<tr><td class="alt2 archived-note" colspan="5">This forum has been archived. Its threads can be read, but no new posts can be made.</td></tr>' : ''}
      ${own.length ? own.map((t, i) => threadRow(t, profiles, i % 2 === 1, board.archived)).join('') : '<tr><td class="alt1 empty-row" colspan="5">There are no threads in this forum yet.</td></tr>'}
    </table>`
}

async function homePage() {
  const [site, boards, profiles, threads] = await Promise.all([forum.site(), forum.boards(), forum.profiles(), forum.threads()])
  return homeView({ site, boards, profiles, threads })
}

async function boardPage(slug) {
  const [boards, profiles, threads] = await Promise.all([forum.boards(), forum.profiles(), forum.threads()])
  const board = boards.find(b => b.slug === slug)
  if (!board) return `${crumbs([['Home', '#home'], ['Error']])}${messageBox('Forum not found', 'This forum does not exist, or it was removed.')}`
  return boardView({ board, profiles, threads })
}
