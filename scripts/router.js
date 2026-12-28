const routes = [
  [/^(home)?$/, () => homePage()],
  [/^board\/([a-z0-9-]+)$/, m => boardPage(m[1])],
  [/^thread\/([a-z0-9-]+\/[a-z0-9-]+)$/, m => threadPage(m[1])],
  [/^profile\/([a-z0-9-]+)$/, m => profilePage(m[1])],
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
  document.getElementById('navLeft').innerHTML = (site.nav?.left ?? []).map(navLink).join('')
  document.getElementById('navRight').innerHTML = (site.nav?.right ?? []).map(navLink).join('')
  document.getElementById('siteFooter').textContent = site.footer ?? ''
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
