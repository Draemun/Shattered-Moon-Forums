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
  return `<div class="quote">
    <div class="quote-head smallfont">Quote: <a class="post-reply" href="#thread/${esc(thread.id)}" data-post="${esc(original.id)}">originally posted by <b>${esc(who.username)}</b></a></div>
    <div class="quote-body">${esc(shorten(plain(original.text), 160))}</div>
  </div>`
}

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
  return `<table class="tborder post" id="post-${esc(post.id)}" cellspacing="1" cellpadding="0">
    <tr>
      <td class="thead post-head" colspan="2">
        <span class="post-date">${formatDate(post.date)}</span>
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
        <div class="post-text">${renderPost(post.text, profiles)}</div>
        ${postImages(post)}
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
  const [boards, profiles] = await Promise.all([forum.boards(), forum.profiles()])
  const thread = await forum.thread(id).catch(() => null)
  if (!thread) return `${crumbs([['Home', '#home'], ['Error']])}${messageBox('Thread not found', 'This thread does not exist, or it was removed.')}`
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
