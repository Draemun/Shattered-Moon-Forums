# Shattered Moon Forums

How the forum site is built, where its data lives, and how to change it by hand.

- It's a static site, like the Shattered Moon website: plain HTML, CSS and JavaScript, with no build step.
- It looks like an early-2000s message board: everything is in bordered tables with a title bar, column headings and alternating row colours, in small Verdana.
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
index.html               The page shell: logo and "Welcome, Guest" box, nav bar, <main id="app">, footer
robots.txt               Blocks search engines
.nojekyll                Tells GitHub Pages to serve the files as they are

scripts/
  util.js                Loading, escaping, dates, markdown, avatars, ratings, breadcrumbs, message boxes
  data.js                Where each kind of data is loaded from
  router.js              The routes, the title, nav and footer from site.json, and drawing pages
  pages/
    home.js              Home (announcement, boards by category, statistics) and board pages (thread lists)
    thread.js            A thread: one table per post, user details on the left
    profile.js           A profile: icon, details, rep, bio, threads started, friends
    page.js              Markdown pages from content/, and the not-found and error pages

styles/
  base.css               Colours (variables at the top), fonts and the starry background
  layout.css             The table frame, title bars and rows, header, nav bar, breadcrumbs, avatars
  home.css               Board and thread lists
  thread.css             Posts
  profile.css            Profile pages
  content.css            Markdown pages

content/                 Markdown pages: rules.md, contact.md, login.md
data/
  site.json              Title, tagline, announcement, nav links, footer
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
| `#home` or nothing | The announcement, every board grouped by category with its thread and post counts and last post, and statistics |
| `#board/<slug>` | One board's threads, pinned ("Sticky") first, then the most recently active |
| `#thread/<board>/<thread>` | A thread |
| `#profile/<id>` | A profile |
| `#page/<name>` | `content/<name>.md` |

Slugs and ids are lowercase letters, numbers and dashes only, and profile ids can also use `_`. Anything else shows "not found".

## The data files

err. keeps these in step. When editing by hand, keep them in step too: a new thread needs its file **and** its line in `threads.json`.

### site.json

```json
{
  "title": "Shattered Moon Forums",
  "tagline": "Small text under the title",
  "noticeTitle": "Announcement",
  "notice": "Markdown shown in a box at the top of the home page. Leave it empty for no box.",
  "footer": "Optional line at the bottom of every page. Leave it out for none",
  "poweredBy": "Optional second bottom line",
  "nav": [{ "label": "Home", "route": "home" }, { "label": "News", "route": "board/news" }]
}
```

### boards.json

```json
[{ "slug": "general", "title": "General", "description": "Talk about anything.", "category": "Community" }]
```

Boards with the same `category` share a table on the home page, in the order they appear here. Without one, a board goes under "Forums".

`"archived": true` marks a dead board: a dashed folder and **[Archived]** on the home page, a note on the board, and "This thread is closed" under each of its threads. The Guild Halls boards use it.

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
  "lastAuthor": "admin",
  "agree": 3,
  "disagree": 1,
  "replies": 1,
  "pinned": false,
  "excerpt": "The first post's text as plain text, shown on profiles"
}]
```

`agree` and `disagree` are the first post's, shown as the thread's Rating. `lastDate` and `lastAuthor` are the newest post's, shown as Last Post. `replies` is the number of posts after the first.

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
- **`closed`** (on the thread, `"closed": true`) shows "This thread is closed" under it, for one thread on a live board.
- **`corrupted`** (on a post) damages it. `"partial"` shows the text as plain monospace under "This post was damaged", with no markdown; write the broken bits into the text yourself with ▒. `"unreadable"` hides the text and shows a "Try to open" button that only ever gives read errors. A damaged post can leave out `date`, which shows as ????/??/??, and its `author` can be an id with no profile.
- **`corrupted`** (on a thread index entry, `"corrupted": true`) lists the thread with a monospace title, and opening it shows "Thread could not be opened". It needs no thread file.
- **`replyTo`** shows a quote box, "originally posted by name", with the start of that post. Clicking it jumps to the original.

## Text and safety

- **Posts and bios** are markdown. Any HTML typed in them is shown as text, never run. `@username` becomes a link to that profile when the username exists.
- **Notice and content pages** are written by staff, so HTML in them does work.
- **Links** to `javascript:`, `data:` and `vbscript:` addresses are removed everywhere.

## Adding things by hand

- **A board:** add it to `boards.json`. For a link in the nav bar, add `{ "label": "...", "route": "board/<slug>" }` to `nav` in `site.json`.
- **A content page:** add `content/<name>.md`, and link to `#page/<name>`.
- **A thread:** add `data/threads/<board>/<thread>.json` and its summary in `threads.json`.
- **A post:** add it to the end of the thread's `posts`, then update `lastDate`, `lastAuthor` and `replies` in `threads.json`.

## Styling

- Colours are variables at the top of [styles/base.css](../styles/base.css). Change them there.
- Mobile rules use `@media` blocks at the end of each file.

## Caching after changes

Phones keep old copies of CSS and JS. `index.html` loads each with a version number (`styles/home.css?v=5`). **Raise the number whenever you change that file.** Data files are always loaded fresh.

## What err. writes

err. (the Discord bot) changes this repo through GitHub, one commit at a time. Its commits end with `(via err., by name)`, or `(via err., by the forum mirror)` for threads copied from Discord.

- **New threads** come from the Discord forum. A thread goes up when it's closed there: its file in `data/threads/<board>/`, its line in `threads.json`, and any images in `assets/posts/<board>/<thread>/`. Posts get the next free number as `id`.
- **Dates** are in-world. The thread's era picks the first date, and later posts keep the real gaps between the Discord messages.
- **The board** is the Discord thread's first tag that matches a board that isn't archived, or `general`.
- **Characters** are added to `profiles.json` with `/character create`. `character` holds the roster name or the handle, never anything about the member behind it.
- **Edits by hand** are safe: err. reads each file again right before it commits and changes only what it needs. On a mirrored thread, an edit made in Discord later replaces that post's `text` again, so fix mirrored posts with `/forum post edit`, which updates both.
- **Hidden things** (`/forum post hide`, `/forum thread hide`) are taken out of the files and kept by err. until they're shown again. Anything that was ever committed stays in the repo's history, so a reveal stays secret only if it's hidden before it first goes up.
