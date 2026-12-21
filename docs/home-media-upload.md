# Homepage research media

## Homepage slideshow

Add videos to the appropriate Research card in `data/research_topics.yaml`. The homepage reads that list on every Hugo build. By default, each direction cycles through its videos in random order before repeating. Clicking the same direction again draws another video.

To feature just one recording on the homepage, set `featured_demo` in `data/home_hero.yaml` to the original filename without its extension. For example, `palm-progress` selects PALM for both the Manipulation preview and **Full demo**. Removing the field restores rotation. The Research page always lists all projects.

Each research direction uses a full-bleed video background. **Full demo** opens the original recording. For a split-screen edit, the dialog also offers each preview panel and **Both**. Switching between these three views keeps the same playback position. **Original** returns to the uncropped recording.

1. Put the recording in `static/media/research/demos/` with a unique filename. Use a browser-compatible format such as H.264 MP4.
2. Under the matching direction, set the card's `demo` to a path like `media/research/demos/new-recording.mp4`. For multiple recordings use a `demos` list with one `src` per entry. Each entry can have its own `poster`, `preview` and short `label`.
3. Rebuild the site. The carousel skips image-only cards and duplicate sources within a direction. It shows the direction's image when no videos are available.

The player uses an optional `preview` or plays up to 12 seconds of the original. While the video loads, it displays the clip's poster, the card poster or the direction image, in that order. In `data/home_hero.yaml`, `name` overrides the direction's `nav_title` for the homepage selector, tooltip, screen reader and video dialog. An optional `compact` label shortens the visible button text.

For an optional custom edit of `new-recording.mp4`, provide both `static/media/home/new-recording.mp4` and `static/images/hero/new-recording.jpg`. The homepage prefers that pair. You can add an accessible description and one or two panel captions to `data/home_demos.yaml` keyed by `new-recording`. If you replace the original, regenerate or remove the matching pair.

To enable comparisons for a two-caption edit, set `split` to the fraction of the edited frame occupied by the left panel. Use `0.5` for equal halves. If the edit starts partway through the original, set `preview_start` to that time in seconds. Both settings should match the edits in `scripts/build-home-demos.sh`. Omit `split` for recordings without separate views.

Run `./scripts/build-home-demos.sh` with FFmpeg and libx264 to reproduce the existing edits. The crop coordinates are specific to those recordings. The regular Hugo build requires no video processing.

## Research Directions grid

The separate grid below News uses the publication figures configured in `data/research_media.yaml`. Its four slots correspond to the IDs in `data/research.yaml`.

## Research page and direction pages

The Research overview and direction pages read `data/research_topics.yaml` in file order. Put a new project first to feature it. Each direction has a horizontal selector that scrolls as projects are added. Arrow buttons, keyboard navigation and swiping across the preview switch the active project. Five or more entries automatically enable search within that direction by name, description, venue or year.

Use `short_title` for the project selector and `outcome` for one or two sentences describing the work and what the demo shows. Both are optional. The overview falls back to `title` and a short excerpt from `summary`. The direction page shows the full summary. An image-only project can use `image` and `alt`. For multiple recordings, give each a short `label` so visitors can switch views. Each view opens its own full recording.

The four links at the top of Research use `overview_title`, `cover` and `example` from `data/research.yaml`. Choose a representative still and check the crop on desktop and mobile when changing a cover. The compact navigation uses `compact_title`. Each section uses the official `display_title`, with `focus` on the overview and the original `paragraphs` on the direction page.

The outdoor navigation preview uses `focus_camera` to keep its depth inset outside the preview frame. Omit this setting for ordinary videos. The full recording always retains its original framing.

## Public media policy

- Use a traceable figure, photograph, or video from an actual PAIRS Lab project.
- Prefer an existing asset in `static/images/featured-*` or `static/images/publications/` and describe what is visibly present in the alt text.
- Keep the four top-level slots aligned with the four entries in `data/research.yaml`; do not add a slot merely to fill space.
- Do not publish AI-generated concept media as evidence of a research system or experiment.

For the separate grid, set `media_file` and `poster` in `data/research_media.yaml`. Use a silent H.264 MP4, 16:9, 6–8 seconds, at 1280×720 or 1920×1080. Confirm participant consent, media ownership, and the accuracy of the accompanying text before committing it.

AI-generated motion drafts are internal previsualization only. The helper script writes them to `working-assets/research-video-drafts/`, which Hugo does not publish. Never reference those files from `data/research_media.yaml` or `data/research.yaml`.
