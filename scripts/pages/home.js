function threadCard(thread, profiles) {
  const author = profileOf(profiles, thread.author)
  return `<a class="thread-card${thread.pinned ? ' pinned' : ''}" href="#thread/${esc(thread.id)}" title="${esc(thread.title)}">
    <div class="card-author">${avatar(author, 'small')}<span class="card-username">${esc(author.username)}</span></div>
    <div class="card-title">${esc(shorten(thread.title, 24))}</div>
    ${votes(thread.agree, thread.disagree, 'card-votes')}
  </a>`
}

function threadGrid(threads, profiles) {
  if (!threads.length) return '<p class="empty">No threads yet.</p>'
  return `<div class="thread-grid">${sortThreads(threads).map(t => threadCard(t, profiles)).join('')}</div>`
}

function homeView({ site, profiles, threads, board = null }) {
  const shown = board ? threads.filter(t => t.board === board.slug) : threads
  const notice = site.notice ? `<aside class="panel notice">${renderTrusted(site.notice)}</aside>` : ''
  const head = board ? `<div class="board-head"><h1>${esc(board.title)}</h1>${board.description ? `<p>${esc(board.description)}</p>` : ''}</div>` : ''
  return `<div class="layout-home${notice ? '' : ' no-notice'}">
    ${notice}
    <section class="panel threads-panel">${head}${threadGrid(shown, profiles)}</section>
  </div>`
}

async function homePage() {
  const [site, profiles, threads] = await Promise.all([forum.site(), forum.profiles(), forum.threads()])
  return homeView({ site, profiles, threads })
}

async function boardPage(slug) {
  const [site, boards, profiles, threads] = await Promise.all([forum.site(), forum.boards(), forum.profiles(), forum.threads()])
  const board = boards.find(b => b.slug === slug)
  if (!board) return panelMessage('Board not found', 'This board does not exist, or it was removed.')
  return homeView({ site, profiles, threads, board })
}
