function friendRow(profile) {
  return profileLink(profile, `${avatar(profile, 'small')}<span>${esc(profile.username)}</span>`, 'friend')
}

function profileThreads(profile, threads) {
  const own = sortThreads(threads.filter(t => t.author === profile.id))
  if (!own.length) return '<p class="empty">No threads yet.</p>'
  return own.map(t => `<a class="profile-thread" href="#thread/${esc(t.id)}">
    <div class="profile-thread-title">${esc(t.title)}</div>
    ${t.excerpt ? `<div class="profile-thread-excerpt">${esc(shorten(t.excerpt, 320))}</div>` : ''}
  </a>`).join('')
}

function profileView({ profile, profiles, threads }) {
  const friends = (profile.friends ?? []).map(id => profileOf(profiles, id))
  const rep = profile.rep ?? {}
  return `<div class="layout-profile">
    <div class="profile-columns">
      <aside class="profile-side">
        <div class="panel profile-card">
          ${avatar(profile, 'profile')}
          <div class="profile-username">${esc(profile.username)}</div>
          ${rankBadge(profile)}
          <dl class="profile-stats">
            <div><dt>Join date:</dt><dd>${formatDay(profile.joined)}</dd></div>
            <div><dt>Post count:</dt><dd>${Number(profile.posts) || 0}</dd></div>
          </dl>
          <dl class="profile-stats profile-rep">
            <div><dt class="vote-up">Positive Rep:</dt><dd>${Number(rep.positive) || 0}</dd></div>
            <div><dt class="vote-down">Negative Rep:</dt><dd>${Number(rep.negative) || 0}</dd></div>
          </dl>
        </div>
        <div class="panel friends">
          <h2>Friends</h2>
          ${friends.length ? friends.map(friendRow).join('') : '<p class="empty">No friends yet.</p>'}
        </div>
      </aside>
      <section class="profile-main">
        <div class="panel profile-bio">${profile.bio ? renderPost(profile.bio, profiles) : '<p class="empty">This user has not written anything about themselves.</p>'}</div>
        <div class="panel profile-threads">${profileThreads(profile, threads)}</div>
      </section>
    </div>
  </div>`
}

async function profilePage(id) {
  const [profiles, threads] = await Promise.all([forum.profiles(), forum.threads()])
  const profile = profiles.find(p => p.id === id)
  if (!profile) return panelMessage('User not found', 'This user does not exist, or their account was removed.')
  return profileView({ profile, profiles, threads })
}
