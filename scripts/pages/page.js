function contentView(markdown, slug) {
  const title = (String(markdown).match(/^#\s+(.+)$/m)?.[1] ?? slug).trim()
  const body = String(markdown).replace(/^#\s+.+\r?\n?/m, '')
  return `${crumbs([['Home', '#home'], [title]])}
    <table class="tborder content-table" cellspacing="1" cellpadding="0">
      <tr><td class="tcat">${esc(title)}</td></tr>
      <tr><td class="alt1 content-cell">${renderTrusted(body)}</td></tr>
    </table>`
}

async function contentPage(slug) {
  const markdown = await forum.page(slug).catch(() => null)
  if (markdown === null) return `${crumbs([['Home', '#home'], ['Error']])}${messageBox('Page not found', 'This page does not exist.')}`
  return contentView(markdown, slug)
}

function notFoundView() {
  return `${crumbs([['Home', '#home'], ['Error']])}${messageBox('Not found', 'The page you were looking for could not be found.')}`
}

function errorView() {
  return messageBox('Error', 'Something went wrong while loading this page. Please try again later.')
}
