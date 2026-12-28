# Shattered Moon Forums

How the forum site is built, where its data lives, and how to change it by hand.

- It's a static site, like the Shattered Moon website: plain HTML, CSS and JavaScript, with no build step.
- There is one HTML file ([index.html](../index.html)). Every page is drawn by a JavaScript function into `<main id="app">`.
- Pages are picked by the URL hash, like `#thread/general/hello`.
- Everything the forum shows (boards, threads, posts, profiles) is JSON in [data/](../data/). err. writes these files from Discord. They can also be edited by hand.
- Search engines are asked to stay away: `robots.txt` blocks them, and `index.html` has a `noindex` tag.

## Running it locally

Pages load their data with `fetch()`, which browsers block on `file://` URLs, so serve the folder:

```sh
npx serve .
```

Then open the address it prints.

## Folder layout

```
index.html               The page shell: header, nav, <main id="app">, every <script> and stylesheet
robots.txt               Blocks search engines
.nojekyll                Tells GitHub Pages to serve the files as they are

scripts/
  util.js                Loading, escaping, dates, markdown, avatars, votes
  data.js                Where each kind of data is loaded from
  router.js              The routes, the header and nav, and drawing pages
  pages/
    home.js              Home and board pages: the notice and the thread cards
    thread.js            A thread and its posts
    profile.js           A profile: icon, details, rep, friends, bio, threads
    page.js              Markdown pages from content/, and the not-found and error pages

styles/
  base.css               Colours (variables at the top), fonts, the faint starry background
  layout.css             The black top bar with the title and links, panels, avatars, votes
  home.css               Notice and thread card grid
  thread.css             Posts
  profile.css            Profile pages
  content.css            Markdown pages

content/                 Markdown pages: rules.md, contact.md, login.md
data/
  site.json              Title, footer, notice, nav links
  boards.json            The boards
  profiles.json          Every profile
  threads.json           Every thread's summary, for the home page, boards and profiles
  threads/<board>/<thread>.json   A whole thread, with its posts
assets/
  profiles/<id>/         Icons
  posts/<board>/<thread>/  Images in posts
img/                     Site images
docs/                    This file
```

## Routes

| Hash | Page |
|---|---|
| `#home` or nothing | Every thread, pinned first, then the most recently active |
| `#board/<slug>` | One board's threads |
| `#thread/<board>/<thread>` | A thread |
| `#profile/<id>` | A profile |
| `#page/<name>` | `content/<name>.md` |

Slugs and ids are lowercase letters, numbers and dashes only. Anything else shows "not found".

## The data files

err. keeps these in step. When editing by hand, keep them in step too: a new thread needs its file **and** its line in `threads.json`.

### site.json

```json
{
  "title": "Shattered Moon Forums",
  "footer": "Shattered Moon Forums",
  "notice": "Markdown shown in the box on the left of the home page. Leave it empty for no box.",
  "nav": {
    "left": [{ "label": "Home", "route": "home" }, { "label": "News", "route": "board/news" }],
    "right": [{ "label": "Rules", "route": "page/rules" }]
  }
}
```

### boards.json

```json
[{ "slug": "general", "title": "General", "description": "Talk about anything." }]
```

### profiles.json

```json
[{
  "id": "admin",
  "character": "The character behind it, for staff and err. Never shown on the site",
  "username": "admin",
  "rank": "Owner",
  "rankColor": "#a78bfa",
  "icon": "assets/profiles/admin/icon.png",
  "bio": "Markdown",
  "joined": "2001-02-03",
  "posts": 58,
  "rep": { "positive": 120, "negative": 3 },
  "friends": ["newmember"]
}]
```

- `icon` can be empty. An empty icon shows a grey dashed square.
- `rank` and `rankColor` are optional. The colour must be a hex code like `#a78bfa`.
- `joined`, `posts` and `rep` are set by staff and never counted by the site, so they can say whatever the story needs.

### threads.json

One summary per thread:

```json
[{
  "id": "general/hello",
  "board": "general",
  "title": "Hello?",
  "author": "newmember",
  "date": "2001-05-13T10:02:11",
  "lastDate": "2001-05-13T11:30:25",
  "agree": 3,
  "disagree": 1,
  "replies": 1,
  "pinned": false,
  "excerpt": "The first post's text as plain text, shown on profiles"
}]
```

`agree` and `disagree` are the first post's, shown on the thread card.

### threads/&lt;board&gt;/&lt;thread&gt;.json

```json
{
  "id": "general/hello",
  "board": "general",
  "title": "Hello?",
  "posts": [{
    "id": "1",
    "author": "newmember",
    "date": "2001-05-13T10:02:11",
    "text": "Markdown",
    "agree": 3,
    "disagree": 1,
    "replyTo": "an earlier post's id, optional",
    "notice": "Optional bold line above the text, like USER WAS BANNED FOR THIS POST",
    "images": ["assets/posts/general/hello/1.png"]
  }]
}
```

- **Dates** are written `YYYY-MM-DDTHH:MM:SS` and shown as `YYYY/MM/DD at HH:MM:SS`, exactly as written, with no time zone change. In-world dates like 2001 work.
- **`author`** is a profile id. A missing profile shows the id as the name, with an empty icon and no link.
- **`replyTo`** shows "reply to text:@name ..." above the post. Clicking it jumps to the original post.

## Text and safety

- **Posts and bios** are markdown. Any HTML typed in them is shown as text, never run. `@username` becomes a link to that profile when the username exists.
- **Notice and content pages** are written by staff, so HTML in them does work.
- **Links** to `javascript:`, `data:` and `vbscript:` addresses are removed everywhere.

## Adding things by hand

- **A board:** add it to `boards.json`. For a link in the nav, add `{ "label": "...", "route": "board/<slug>" }` to `site.json`.
- **A content page:** add `content/<name>.md`, and link to `#page/<name>`.
- **A thread:** add `data/threads/<board>/<thread>.json` and its summary in `threads.json`.
- **A post:** add it to the end of the thread's `posts`, then update `lastDate` and `replies` in `threads.json`.

## Styling

- Colours are variables at the top of [styles/base.css](../styles/base.css). Change them there.
- Mobile rules use `@media` blocks at the end of each file.

## Caching after changes

Phones keep old copies of CSS and JS. `index.html` loads each with a version number (`styles/home.css?v=1`). **Raise the number whenever you change that file.** Data files are always loaded fresh.
