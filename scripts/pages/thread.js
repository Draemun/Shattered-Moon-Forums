function postImages(post) {
  const images = (post.images ?? []).filter(src => typeof src === 'string')
  if (!images.length) return ''
  return `<div class="post-images">${images.map(src => `<a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt=""></a>`).join('')}</div>`
}

function replyLine(post, thread, profiles) {
  if (!post.replyTo) return ''
  const original = thread.posts.find(p => p.id === post.replyTo)
  if (!original) return ''
  const who = profileOf(profiles, original.author)
  return `<a class="post-reply" href="#thread/${esc(thread.id)}" data-post="${esc(original.id)}">reply to text:@${esc(who.username)} ${esc(shorten(plain(original.text), 14))}</a>`
}

function postView(post, index, thread, profiles) {
  const author = profileOf(profiles, post.author)
  return `<article class="panel post" id="post-${esc(post.id)}">
    <div class="post-author">
      ${profileLink(author, avatar(author, 'large'))}
      ${profileLink(author, esc(author.username), 'post-username')}
      ${rankBadge(author)}
      ${votes(post.agree, post.disagree, 'post-votes')}
    </div>
    <div class="post-body">
      ${index === 0 ? `<h1 class="thread-title">${esc(thread.title)}</h1>` : ''}
      <div class="post-date">${formatDate(post.date)}</div>
      ${replyLine(post, thread, profiles)}
      ${post.notice ? `<div class="post-notice">${esc(post.notice)}</div>` : ''}
      <div class="post-text">${renderPost(post.text, profiles)}</div>
      ${postImages(post)}
    </div>
  </article>`
}

function threadView({ thread, boards, profiles }) {
  const board = boards.find(b => b.slug === thread.board)
  const crumbs = `<div class="crumbs"><a href="#home">Home</a> &rsaquo; ${board ? `<a href="#board/${esc(board.slug)}">${esc(board.title)}</a> &rsaquo; ` : ''}<span>${esc(shorten(thread.title, 60))}</span></div>`
  const posts = (thread.posts ?? []).map((p, i) => postView(p, i, thread, profiles)).join('')
  return `<div class="layout-thread">${crumbs}${posts || '<p class="empty">This thread is empty.</p>'}</div>`
}

async function threadPage(id) {
  const [boards, profiles] = await Promise.all([forum.boards(), forum.profiles()])
  const thread = await forum.thread(id).catch(() => null)
  if (!thread) return panelMessage('Thread not found', 'This thread does not exist, or it was removed.')
  return threadView({ thread, boards, profiles })
}

document.addEventListener('click', event => {
  const link = event.target.closest?.('.post-reply')
  if (!link) return
  const target = document.getElementById(`post-${link.dataset.post}`)
  if (!target) return
  event.preventDefault()
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  target.classList.add('flash')
  setTimeout(() => target.classList.remove('flash'), 1200)
})
