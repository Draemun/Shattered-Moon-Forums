function friendRows(friends) {
  if (!friends.length) return '<tr><td class="alt1 smallfont" colspan="2">This user has no friends yet.</td></tr>'
  return friends.map((f, i) => `<tr>
    <td class="${i % 2 ? 'alt2' : 'alt1'} friend-icon">${profileLink(f, avatar(f, 'small'))}</td>
    <td class="${i % 2 ? 'alt2' : 'alt1'}">${profileLink(f, esc(f.username), 'username')}${f.rank ? `<div class="smallfont">${esc(f.rank)}</div>` : ''}</td>
  </tr>`).join('')
}

function threadRows(profile, threads) {
  const own = sortThreads(threads.filter(t => t.author === profile.id))
  if (!own.length) return '<tr><td class="alt1 smallfont">This user has not started any threads.</td></tr>'
  return own.map((t, i) => `<tr><td class="${i % 2 ? 'alt2' : 'alt1'}">
    <a href="#thread/${esc(t.id)}"><b>${esc(t.title)}</b></a> <span class="smallfont">${formatDate(t.date)}</span>
    ${t.excerpt ? `<div class="smallfont excerpt">${esc(shorten(t.excerpt, 240))}</div>` : ''}
  </td></tr>`).join('')
}

function profileView({ profile, profiles, threads }) {
  const friends = (profile.friends ?? []).map(id => profileOf(profiles, id))
  const rep = profile.rep ?? {}
  return `${crumbs([['Home', '#home'], [`View Profile: ${profile.username}`]])}
    <table class="tborder profile-head" cellspacing="1" cellpadding="0">
      <tr><td class="tcat" colspan="2">View Profile: ${esc(profile.username)}</td></tr>
      <tr>
        <td class="alt2 profile-avatar">${avatar(profile, 'profile')}</td>
        <td class="alt1 profile-summary">
          <div class="profile-name"><b>${esc(profile.username)}</b></div>
          ${rankLine(profile)}
          <table class="stat-table" cellspacing="0" cellpadding="0">
            <tr><td class="stat-label">Join Date:</td><td>${formatDay(profile.joined)}</td></tr>
            <tr><td class="stat-label">Total Posts:</td><td>${Number(profile.posts) || 0}</td></tr>
            <tr><td class="stat-label">Positive Rep:</td><td class="vote-up">${Number(rep.positive) || 0}</td></tr>
            <tr><td class="stat-label">Negative Rep:</td><td class="vote-down">${Number(rep.negative) || 0}</td></tr>
          </table>
        </td>
      </tr>
    </table>
    <div class="profile-columns">
      <div class="profile-main">
        <table class="tborder" cellspacing="1" cellpadding="0">
          <tr><td class="tcat">About ${esc(profile.username)}</td></tr>
          <tr><td class="alt1 profile-bio">${profile.bio ? renderPost(profile.bio, profiles) : '<span class="smallfont">This user has not written anything about themselves.</span>'}</td></tr>
        </table>
        <table class="tborder" cellspacing="1" cellpadding="0">
          <tr><td class="tcat">Threads started by ${esc(profile.username)}</td></tr>
          ${threadRows(profile, threads)}
        </table>
      </div>
      <div class="profile-side">
        <table class="tborder" cellspacing="1" cellpadding="0">
          <tr><td class="tcat" colspan="2">Friends (${friends.length})</td></tr>
          ${friendRows(friends)}
        </table>
      </div>
    </div>`
}

async function profilePage(id) {
  const [profiles, threads] = await Promise.all([forum.profiles(), forum.threads()])
  const profile = profiles.find(p => p.id === id)
  if (!profile) return `${crumbs([['Home', '#home'], ['Error']])}${messageBox('User not found', 'This user does not exist, or their account was removed.')}`
  return profileView({ profile, profiles, threads })
}
