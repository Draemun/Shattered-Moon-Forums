const SLUG = /^[a-z0-9-]+$/
const THREAD_ID = /^[a-z0-9-]+\/[a-z0-9-]+$/

const forum = {
  site: () => loadJson('data/site.json'),
  boards: () => loadJson('data/boards.json'),
  profiles: () => loadJson('data/profiles.json'),
  threads: () => loadJson('data/threads.json'),
  thread: id => {
    if (!THREAD_ID.test(id)) return Promise.reject(new Error('Bad thread id'))
    return loadJson(`data/threads/${id}.json`)
  },
  page: slug => {
    if (!SLUG.test(slug)) return Promise.reject(new Error('Bad page name'))
    return loadText(`content/${slug}.md`)
  },
}
