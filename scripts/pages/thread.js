function postImages(post) {
  const images = (post.images ?? []).filter(src => typeof src === 'string')
  if (!images.length) return ''
  return `<div class="post-images">${images.map(src => `<a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt=""></a>`).join('')}</div>`
}

function replyLine(post, thread, profiles) {
  if (!post.replyTo) return ''
  const original = thread.posts.find(p => p.id === post.replyTo)
  if (!original) return ''
  const quoted = original.corrupted === 'unreadable' ? '[damaged]' : shorten(plain(original.text ?? ''), 160)
  const who = profileOf(profiles, original.author)
  return `<div class="quote">
    <div class="quote-head smallfont">Quote: <a class="post-reply" href="#thread/${esc(thread.id)}" data-post="${esc(original.id)}">originally posted by <b>${esc(who.username)}</b></a></div>
    <div class="quote-body">${esc(quoted)}</div>
  </div>`
}

function postContent(post, profiles) {
  if (post.corrupted === 'unreadable') {
    return `<div class="post-damaged">
      <div class="smallfont">This post is damaged and could not be opened.</div>
      <button type="button" class="post-open" data-tries="0">Try to open</button>
      <div class="post-error smallfont"></div>
    </div>`
  }
  if (post.corrupted) {
    return `<div class="post-notice">This post was damaged. Parts of it could not be recovered.</div>
      <div class="post-text post-corrupt">${esc(post.text ?? '').replace(/\n/g, '<br>')}</div>`
  }
  return `<div class="post-text">${renderPost(post.text, profiles)}</div>${postImages(post)}`
}

const OPEN_ERRORS = [
  'Read error. The data for this post is damaged.',
  'Read error. Still damaged.',
  'Read error at the same place again.',
  'It will not open.',
]

function userInfo(author) {
  if (author.missing) return '<div class="smallfont">Unregistered</div>'
  const rep = author.rep ?? {}
  return `<div class="smallfont user-info">
    <div>Join Date: ${formatDay(author.joined)}</div>
    <div>Posts: ${Number(author.posts) || 0}</div>
    <div>Rep: ${rating(rep.positive, rep.negative)}</div>
  </div>`
}

function postView(post, index, thread, profiles) {
  const author = profileOf(profiles, post.author)
  const date = post.date ? formatDate(post.date) : '????/??/?? at ??:??:??'
  return `<table class="tborder post${post.corrupted ? ' post-corrupted' : ''}" id="post-${esc(post.id)}" cellspacing="1" cellpadding="0">
    <tr>
      <td class="thead post-head" colspan="2">
        <span class="post-date">${date}</span>
        <span class="post-number">#${index + 1}</span>
      </td>
    </tr>
    <tr>
      <td class="alt2 post-author">
        ${profileLink(author, `<b>${esc(author.username)}</b>`, 'post-username')}
        ${rankLine(author)}
        ${profileLink(author, avatar(author, 'post'))}
        ${userInfo(author)}
      </td>
      <td class="alt1 post-body">
        ${index === 0 ? `<div class="post-title"><b>${esc(thread.title)}</b></div>` : ''}
        ${post.notice ? `<div class="post-notice">${esc(post.notice)}</div>` : ''}
        ${replyLine(post, thread, profiles)}
        ${postContent(post, profiles)}
      </td>
    </tr>
    <tr>
      <td class="alt2 post-foot"></td>
      <td class="alt1 post-foot smallfont">
        <span class="post-rating">Agree <span class="vote-up">${Number(post.agree) || 0}</span> &middot; Disagree <span class="vote-down">${Number(post.disagree) || 0}</span></span>
      </td>
    </tr>
  </table>`
}

function threadView({ thread, boards, profiles }) {
  const board = boards.find(b => b.slug === thread.board)
  const trail = crumbs([['Home', '#home'], ...(board ? [[board.title, `#board/${board.slug}`]] : []), [shorten(thread.title, 60)]])
  const posts = (thread.posts ?? []).map((p, i) => postView(p, i, thread, profiles)).join('')
  const closed = board?.archived || thread.closed ? '<table class="tborder" cellspacing="1" cellpadding="0"><tr><td class="alt2 archived-note">This thread is closed. No new replies can be made.</td></tr></table>' : ''
  return `${trail}${posts || messageBox('Empty thread', 'This thread has no posts.')}${closed}${trail}`
}

async function threadPage(id) {
  const [boards, profiles, threads] = await Promise.all([forum.boards(), forum.profiles(), forum.threads()])
  const entry = threads.find(t => t.id === id)
  if (entry?.corrupted) return `${crumbs([['Home', '#home'], ['Error']])}${messageBox('Thread could not be opened', 'The data for this thread is damaged and could not be read.')}`
  const thread = await forum.thread(id).catch(() => null)
  if (!thread) return `${crumbs([['Home', '#home'], ['Error']])}${messageBox('Thread not found', 'This thread does not exist, or it was removed.')}`
  return threadView({ thread, boards, profiles })
}

document.addEventListener('click', event => {
  const open = event.target.closest?.('.post-open')
  if (!open) return
  const tries = Number(open.dataset.tries) || 0
  open.dataset.tries = String(tries + 1)
  open.parentElement.querySelector('.post-error').textContent = OPEN_ERRORS[Math.min(tries, OPEN_ERRORS.length - 1)]
  if (tries + 1 >= OPEN_ERRORS.length) open.disabled = true
})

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
