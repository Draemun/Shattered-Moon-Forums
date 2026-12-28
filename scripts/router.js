const routes = [
  [/^(home)?$/, () => homePage()],
  [/^board\/([a-z0-9-]+)$/, m => boardPage(m[1])],
  [/^thread\/([a-z0-9-]+\/[a-z0-9-]+)$/, m => threadPage(m[1])],
  [/^profile\/([a-z0-9_-]+)$/, m => profilePage(m[1])],
  [/^page\/([a-z0-9-]+)$/, m => contentPage(m[1])],
]

function currentRoute() {
  try {
    return decodeURIComponent(location.hash.slice(1))
  } catch {
    return ''
  }
}

function navLink(item) {
  return `<a href="#${esc(item.route)}" data-route="${esc(item.route)}">${esc(item.label)}</a>`
}

async function renderChrome() {
  const site = await forum.site().catch(() => null)
  if (!site) return
  document.title = site.title ?? 'Forums'
  document.getElementById('siteTitle').textContent = site.title ?? 'Forums'
  document.getElementById('siteTagline').textContent = site.tagline ?? ''
  const links = site.nav ?? []
  document.getElementById('navLinks').innerHTML = links.map(navLink).join('<span class="nav-sep">|</span>')
  document.getElementById('siteFooter').innerHTML = [site.footer, site.poweredBy].filter(Boolean).map(esc).join('<br>')
  markActive()
}

function markActive() {
  const route = currentRoute() || 'home'
  document.querySelectorAll('[data-route]').forEach(a => {
    const target = a.dataset.route
    a.classList.toggle('active', route === target || route.startsWith(`${target}/`))
  })
}

async function router() {
  const route = currentRoute()
  const match = routes.map(([pattern, page]) => [route.match(pattern), page]).find(([m]) => m)
  let html
  try {
    html = match ? await match[1](match[0]) : notFoundView()
  } catch (err) {
    console.error(err)
    html = errorView()
  }
  if (route !== currentRoute()) return
  document.getElementById('app').innerHTML = html
  markActive()
  window.scrollTo(0, 0)
}

window.addEventListener('hashchange', router)
window.addEventListener('load', () => {
  renderChrome()
  router()
})
