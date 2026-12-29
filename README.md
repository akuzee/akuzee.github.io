# adamkuzee.github.io

My website: https://adamkuzee.github.io/

Posts and pages are text files in `src/content`. When a change lands on the `main` branch, GitHub rebuilds the site, usually within a couple of minutes.

## Posts

Posts are written in a separate private repo, `site-drafts`, which copies each one here when it's due. **Don't edit `src/content/posts` or `src/assets/images/posts` here.** Changes get overwritten, and anything saved here is public right away.

## Everything else

Papers, writing published elsewhere, projects and the for fun page are files in `src/content/research`, `writing` and `fun`. In `fun`, `kind: project` goes on the projects page, and `game` and `music` go on the for fun page. Edit them in a text editor, or in [Pages CMS](https://app.pagescms.org) if its GitHub app is installed on this repo. The home page bio is in `src/index.njk`, the longer one in `src/about.njk`, and the profile links in `src/_data/site.js`.

To update the CV, replace `src/assets/adam-kuzee-cv.pdf`.

## Substack

The sure way to list a Substack post is to add it under Writing elsewhere, with its link and your own screenshot and description.

Each rebuild also tries to read https://adamkuzee.substack.com, but Substack refuses requests from GitHub's servers, so for now that only works in the local preview.

## Seeing changes before they go live

You need [Node](https://nodejs.org) 22 or newer.

```sh
npm install     # first time only
npm run dev     # then open http://localhost:8080
```

`npm test` checks that hidden posts stay hidden.

If a rebuild fails, for example because of a typo in a file's settings, the site stays as it was. The [Actions tab](https://github.com/adamkuzee/adamkuzee.github.io/actions) shows which file caused it.

## First-time setup on GitHub

In the repo's Settings, under Pages, set Source to **GitHub Actions**.

The design rules are in [STYLE.md](STYLE.md).
