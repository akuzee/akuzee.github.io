# Style guide

A rebuild of https://adamkuzee.wordpress.com/ as a static site made with [Eleventy](https://www.11ty.dev). The pages are plain HTML, CSS and a little JavaScript.

## Files

| File | What it holds |
|---|---|
| `src/css/tokens.css` | Colors, type, spacing and widths. Start here to restyle |
| `src/css/base.css` | Resets and plain HTML elements |
| `src/css/components.css` | Header, split section, items, tiles, posts, button, carousel, footer |
| `src/js/site.js` | Mobile menu and carousel |
| `src/_includes/base.njk` | What every page shares: head, header, footer |
| `src/_includes/item.njk`, `item-text.njk` | One entry in a list |
| `src/_data/site.js` | Site name, address and navigation |
| `src/*.njk` | One file per page. `posts.njk` makes a page for every post |
| `src/content/` | The words: posts, writing, research, fun |
| `src/assets/` | Inter font, icon and images |
| `lib/` | Reads the content, decides which posts are visible, fetches Substack |

## The look

- **Mood:** minimal, text first, lots of white space. No shadows, cards or accent color, and only one line: the thick near-black bar under the header.
- **Color:** near-black `#1e1e1e` on white. Photos and screenshots supply all the color.
- **Type:** Inter throughout. Contrast comes from size, not weight: 60px page headings and 24px item titles at weight 500, above 16px body text at weight 400, line height 1.65.
- **Voice:** page titles and navigation are lowercase, and the site title ends with a period. Papers and posts keep their own capitalization.
- **Shape:** square corners everywhere.

## Layout rules

- Spacing moves in 25px steps (`--space-1` to `--space-5`) and shrinks on small screens. Use these instead of one-off values.
- Side margins are `--space-3` (75px on desktop). Content is at most 1440px wide.
- **Home:** a split section with the bio, logo links and a square photo fills the first screen. Papers and the three newest pieces of writing follow as items.
- **Split** (about page): two equal columns lined up at the top, text on the left, photos on the right.
- **Items** (research, writing, music): the same two columns, one row per entry, lined up at the top. An entry without a screenshot leaves the right side empty.
- **Tiles** (projects, for fun): two per row, screenshot above text.
- **Posts:** a single column of `--width-text` (620px).
- A large empty gap separates the content from the footer. The home page footer leaves out the email and logos, since they are already at the top.

## Images

- Screenshots are 16:10, saved as `.webp` or `.jpg` at 1200x750, under about 200KB. Other shapes are cropped from the bottom. Figures on research items are the exception: they keep their own shape.
- Every image gets an `alt` text that says what it shows.

## Breakpoints

- **781px and below:** columns stack. The home and about pages put the bio first, items and tiles put the screenshot first.
- **599px and below:** the navigation becomes a full-screen menu, and the carousel arrows hide (swipe or use the dots).

## Interactions

- Buttons go from near-black to black on hover.
- Navigation links and item titles underline on hover. Links in text are always underlined.
- Carousel arrows go from 50% to full opacity on hover. The carousel does not autoplay or loop.

## Making a new page

Add a file such as `src/reading.njk`:

```html
---
layout: base.njk
title: reading
description: "One sentence for search engines."
---
<div class="container">
  <div class="page">
    <div class="page__intro stack">
      <h1>reading</h1>
      <p>Body text.</p>
      <p><a class="button" href="/">A button</a></p>
    </div>
  </div>
</div>
```

To show it in the navigation and the sitemap, add it to `nav` in `src/_data/site.js`.
