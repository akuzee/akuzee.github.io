# akuzee.github.io

My website: https://akuzee.github.io/

Posts and pages are text files in `src/content`. When a change lands on the `main` branch, GitHub rebuilds the site, usually within a couple of minutes.

**This repo is public.** Drafts and scheduled posts stay off the website, but anyone can read them here on GitHub, along with their images and every earlier version. Keep anything private somewhere else until it's ready.

## Writing in the browser

[Pages CMS](https://pagescms.org) is a free editor that saves to this repo. It needs a one-time setup that only you can do:

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Install its GitHub app when asked. Choose "Only select repositories" and pick `akuzee.github.io`.
3. Open the repo there. The menu shows Posts, Writing elsewhere, Research and For fun.

To write a post, open Posts and add an entry. Its address comes from the title you first save it with. The status decides where it shows up:

| Status | Where it shows up |
|---|---|
| Draft | Nowhere on the site |
| Public draft | Only on the [easter egg page](https://akuzee.github.io/public-drafts/) |
| Published | On the writing page, once its date has passed |

**To schedule a post**, set the status to Published and pick a future date and time (New York time). The site rebuilds every hour, at about 23 minutes past, so the post appears within roughly an hour of the time you picked. GitHub sometimes runs late.

**To take a post down**, set it back to Draft.

## Writing in a text editor

Add a file to `src/content/posts`. The file name becomes the address, so `my-post.md` goes to `/posts/my-post/`.

```markdown
---
title: "My post"
date: 2027-01-15 09:00
description: "One line for the writing page."
status: draft
---

The post, in markdown.
```

- `status` is `draft`, `public-draft` or `published`. Anything else, or nothing, counts as a draft.
- `date` needs two-digit hours (`09:00`). Without a time, it means midnight in New York.
- Put post images in `src/assets/images/posts` and use them as `![what it shows](/assets/images/posts/photo.jpg)`. Images there only go on the site if a visible post uses them.

## Substack

The sure way to list a Substack post is to add it under Writing elsewhere, with its link and your own screenshot and description.

Each rebuild also tries to read https://adamkuzee.substack.com and list whatever is published there. Don't count on it: Substack often refuses requests from GitHub's servers. When that happens, the site is built without those posts, and the run in the Actions tab shows the warning "Could not read https://adamkuzee.substack.com/feed". A post that comes through both ways is listed once.

## Seeing changes before they go live

You need [Node](https://nodejs.org) 22 or newer.

```sh
npm install     # first time only
npm run dev     # then open http://localhost:8080
```

This preview also shows drafts and scheduled posts, each with a black label. `npm test` checks that hidden posts stay hidden.

## If scheduled posts stop appearing

GitHub turns off the hourly rebuild when a public repo has had no activity for 60 days ([their docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)). Ordinary changes may stop going live too, because the whole workflow is switched off. To turn it back on:

1. Open the [Actions tab](https://github.com/akuzee/akuzee.github.io/actions) and click **Deploy** on the left.
2. Click **Enable workflow**.
3. Click **Run workflow** to rebuild right away.

If a rebuild fails, for example because of a typo in a file's settings, the site stays as it was. The Actions tab shows which file caused it.

## First-time setup on GitHub

In the repo's Settings, under Pages, set Source to **GitHub Actions**.

The design rules are in [STYLE.md](STYLE.md).
