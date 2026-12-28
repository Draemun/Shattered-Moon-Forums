const jsonCache = {}

function loadJson(path) {
  if (!jsonCache[path]) {
    jsonCache[path] = fetch(path, { cache: 'no-cache' }).then(res => {
      if (!res.ok) throw new Error(`Could not load ${path}`)
      return res.json()
    })
    jsonCache[path].catch(() => delete jsonCache[path])
  }
  return jsonCache[path]
}

async function loadText(path) {
  const res = await fetch(path, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Could not load ${path}`)
  return res.text()
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, c => ESCAPES[c])
}

function dateParts(value) {
  const m = String(value ?? '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/)
  if (!m) return null
  const [, y, mo, d, h = '00', mi = '00', s = '00'] = m
  return { y, mo, d, h, mi, s }
}

function formatDate(value) {
  const p = dateParts(value)
  return p ? `XX${p.y.slice(2)}/${p.mo}/${p.d} at ${p.h}:${p.mi}:${p.s}` : esc(value)
}

function formatDay(value) {
  const p = dateParts(value)
  return p ? `XX${p.y.slice(2)}/${p.mo}/${p.d}` : esc(value)
}

function shorten(text, max) {
  const flat = String(text ?? '').replace(/\s+/g, ' ').trim()
  return flat.length > max ? `${flat.slice(0, max - 3).trimEnd()}...` : flat
}

function plain(markdown) {
  return String(markdown ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~>#|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function safeLinks(html) {
  return html.replace(/(href|src)\s*=\s*"\s*(javascript|data|vbscript):[^"]*"/gi, '$1="#"')
}

function renderTrusted(markdown) {
  return safeLinks(marked.parse(String(markdown ?? '')))
}

function renderPost(markdown, profiles) {
  const withMentions = esc(markdown).replace(/(^|[\s(])@([\w.-]+)/g, (all, before, name) => {
    const profile = profiles.find(p => String(p.username).toLowerCase() === name.toLowerCase())
    return profile ? `${before}<a class="mention" href="#profile/${esc(profile.id)}">@${esc(profile.username)}</a>` : all
  })
  return safeLinks(marked.parse(withMentions, { breaks: true }))
}

function profileOf(profiles, id) {
  return profiles.find(p => p.id === id) ?? { id, username: id || 'Guest', rank: '', missing: true }
}

function avatar(profile, size) {
  if (profile.icon) return `<img class="avatar avatar-${size}" src="${esc(profile.icon)}" alt="">`
  return `<div class="avatar avatar-${size} avatar-empty"></div>`
}

function profileLink(profile, inner, cls = '') {
  if (profile.missing) return `<span class="${cls}">${inner}</span>`
  return `<a class="${cls}" href="#profile/${esc(profile.id)}">${inner}</a>`
}

function userLink(profiles, id) {
  const profile = profileOf(profiles, id)
  return profileLink(profile, esc(profile.username), 'username')
}

function rankLine(profile) {
  if (!profile.rank) return ''
  const color = /^#[0-9a-f]{3,8}$/i.test(profile.rankColor ?? '') ? ` style="color:${profile.rankColor}"` : ''
  return `<div class="rank"${color}>${esc(profile.rank)}</div>`
}

function rating(agree, disagree) {
  return `<span class="vote-up">+${Number(agree) || 0}</span> / <span class="vote-down">-${Number(disagree) || 0}</span>`
}

function sortThreads(threads) {
  return [...threads].sort((a, b) =>
    (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.lastDate ?? b.date).localeCompare(String(a.lastDate ?? a.date)))
}

function crumbs(parts) {
  const links = parts.map(([label, href]) => href ? `<a href="${esc(href)}">${esc(label)}</a>` : `<b>${esc(label)}</b>`)
  return `<table class="tborder crumbs" cellspacing="1" cellpadding="0"><tr><td class="alt1 crumbs-cell">${links.join(' <span class="crumb-sep">&gt;</span> ')}</td></tr></table>`
}

function messageBox(title, text) {
  return `<table class="tborder message-box" cellspacing="1" cellpadding="0">
    <tr><td class="tcat">${esc(title)}</td></tr>
    <tr><td class="alt1 message-cell">${esc(text)}</td></tr>
  </table>`
}
