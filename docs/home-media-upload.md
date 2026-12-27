# Homepage research media

## Homepage slideshow

The homepage features one project per direction. Set `featured_demo` in `data/home_hero.yaml` to the stem of a recording listed under that direction in `data/research_topics.yaml`. The current selections are GUIDE, PALM, ThermoHands and TacFoundry. For a paper, set `publication` to its key in `data/publications.yaml` so the project and its demos share the paper’s venue or review status. Use `attribution: Lab prototype` for prototypes. A project without a `project_url` points to its entry on the direction page. When renaming a project, put its old URL slug in `previous_slug` to keep existing bookmarks working.

Use a single view without embedded titles, plots, insets or panel seams. The background for `palm-progress`, for example, is `static/media/home/palm-progress-background.mp4`. Set the direction’s `cover` in `data/research.yaml` to the corresponding still in `images/hero/`. The cover also appears on Research and when the background is unavailable. Leave `featured_demo` empty for a still image without a recording link.

Use native pixels for the backgrounds. PALM reuses the original video stream. ThermoHands uses the annotated camera view from the [hand pose recording](https://thermohands.github.io/resources/annotation_2.mp4). TacFoundry uses the digital cousins gallery starting at 7.5 seconds. When replacing a shot, check its framing in `assets/css/editorial.css`. The `data-hero-video` attribute holds the recording stem.

## Recordings and comparisons

1. Put the H.264 web recording in `static/media/research/demos/`. Keep its longest edge at most 1920 pixels. For crops that require a larger source, the build script reads a same-named master in `working-assets/research-masters/` if present. Hugo does not publish this directory.
2. Set the project's `demo` in `data/research_topics.yaml` to a path like `media/research/demos/new-recording.mp4`. For multiple recordings use a `demos` list with one `src` per entry. Each entry can have its own `poster`, `preview` and short `label`.
3. For a compact Research preview, supply both `static/media/home/new-recording.mp4` and `static/images/hero/new-recording.jpg`. Add a description and panel captions under the filename stem in `data/home_demos.yaml`. Regenerate both assets when changing a recording.

Use `media_note` for a viewing guide and `media_credit` for attribution with Markdown links. Both appear below the recording on the Research overview and direction page. For TireCraft, keep the [Hoi!](https://hoi-dataset.ethz.ch/) footage and texture credits to Tim Engelbracht et al. and the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) link with the cropped preview. The full recording retains the original titles and credits.

**Full demo** on the homepage and Research opens the full web recording. For two-panel previews, set `split` to the fraction occupied by the left view, such as `0.5` for equal halves. Set `preview_start` in seconds when the edit starts partway through the recording. The dialog then offers both individual views and **Both**, preserving playback position between views. **Original** returns to the full recording.

With FFmpeg and libx264, run `./scripts/build-home-demos.sh --backgrounds-only` for the four backgrounds or `./scripts/build-home-demos.sh` for all edits. The crop coordinates are specific to each recording. Check framing on desktop and mobile before publishing. The regular Hugo build requires no video processing.

## Research Directions grid

The separate grid below News uses the publication figures configured in `data/research_media.yaml`. Its four slots correspond to the IDs in `data/research.yaml`.

## Research page and direction pages

The Research overview and direction pages read `data/research_topics.yaml` in file order. Put a new project first to feature it. Each direction has a horizontal selector that scrolls as projects are added. Arrow buttons, keyboard navigation and swiping across the preview switch the active project. Five or more entries automatically enable search within that direction by name, description, venue or year.

Use `short_title` for the project selector and `outcome` for one or two sentences describing the work and what the demo shows. Both are optional. The overview falls back to `title` and a short excerpt from `summary`. The direction page shows the full summary. An image-only project can use `image` and `alt`. For multiple recordings, give each a short `label` so visitors can switch views. Each view opens its own full recording.

The four links at the top of Research use `compact_title`, `cover` and `example` from `data/research.yaml`. The homepage, Research navigation, publication filters and mascot passport share the same short names. Use the direction’s `id` as a paper’s `topic` in `data/publications.yaml`. Each section uses the official `display_title`, with `focus` on the overview and `paragraphs` on the direction page. In `outputs`, use the paper key and a short label without the venue or year. The site reads these from the publication record.

The outdoor navigation preview uses `focus_camera` to keep its depth inset outside the preview frame. Omit this setting for ordinary videos. The full recording always retains its original framing.

## Public media policy

- Use a traceable figure, photograph, or video from an actual PAIRS Lab project.
- Prefer an existing asset in `static/images/featured-*` or `static/images/publications/` and describe what is visibly present in the alt text.
- Keep the four top-level slots aligned with the four entries in `data/research.yaml`; do not add a slot merely to fill space.
- Do not publish AI-generated concept media as evidence of a research system or experiment.

For the separate grid, set `media_file` and `poster` in `data/research_media.yaml`. Use a silent H.264 MP4, 16:9, 6–8 seconds, at 1280×720 or 1920×1080. Confirm participant consent, media ownership, and the accuracy of the accompanying text before committing it.

AI-generated motion drafts are internal previsualization only. The helper script writes them to `working-assets/research-video-drafts/`, which Hugo does not publish. Never reference those files from `data/research_media.yaml` or `data/research.yaml`.
