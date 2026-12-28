function contentView(markdown) {
  return `<section class="panel content-panel">${renderTrusted(markdown)}</section>`
}

async function contentPage(slug) {
  const markdown = await forum.page(slug).catch(() => null)
  if (markdown === null) return panelMessage('Page not found', 'This page does not exist.')
  return contentView(markdown)
}

function notFoundView() {
  return panelMessage('Not found', 'The page you were looking for could not be found.')
}

function errorView() {
  return panelMessage('Error', 'Something went wrong while loading this page. Please try again later.')
}
