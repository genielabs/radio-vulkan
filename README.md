# Radio Vulkan

Radio Vulkan prepares a daily audio bulletin in Italian and English with HomeGenie.
The [Web Publisher](automation/Radio-Vulkan-Web-Publisher.hgx) is an optional automation program for the machine producing the website. Listeners do not need HomeGenie.

## Set up the publisher

1. Install Radio Vulkan with its News Publisher program. Set its language to **Italiano**, select the feeds and choose a daily schedule. Configure AI Genie and speech synthesis for the Italian edition.
2. Use FFmpeg with the libmp3lame encoder. Web Publisher first asks HomeGenie for the executable via `Media.Video/service/FFmpeg.Executables`. If unavailable, it runs `ffmpeg` from the HomeGenie service PATH.
3. Import the HGX in HomeGenie under Automation → Programs, review the code and enable it. The English voice defaults to `en_GB-alba-medium`. Confirm that this voice is available in the synthesizer.
4. Generate an Italian edition. When News Publisher emits `News.Status` with state `completed` and step `published`, Web Publisher prepares that date automatically. Only News Publisher needs a schedule.

The publisher reads News.Edition, News.Audio and News.Image through HomeGenie. It reuses the Italian narration, validates the illustrations and sends the section titles, subtitles, labels and scripts to the default AI Genie provider for translation. Sources stay attached to their original sections. English speech uses the selected voice. Both languages are encoded as mono MP3 at 64 kbps. WAV input and MP3 output travel through pipes. Only the completed MP3 is written to staging.

## Publish to GitHub Pages

Use the orphan branch `gh-pages` of the destination repository as the Pages source, with the site root at `/`. Keep the initial empty commit. The program writes to that branch only.

1. Set **GitHub repository** to `owner/repo` (default `genielabs/radio-vulkan`). Both manual and automatic publishing use this destination. Create a fine-grained GitHub token for this repository only. Grant **Contents → Read and write**. Obtain organization approval if required.
2. Enter the token in the Web Publisher password field in HomeGenie. Keep credentials out of the HGX, repository and API URLs.
3. Leave **Publish new editions automatically** off for the first run. Prepare a date locally and review the result. Run `Web.Push/YYYY-MM-DD` once ready to publish. Verify `index.json` on Pages after deployment.
4. Switch automatic publishing on to publish on new News Publisher events. Web.Prepare and Web.Rebuild always remain local. If publishing fails after staging, use Web.Push to retry without generating audio or translating again.

The default retention is seven published dates. Each push combines the selected local date with the complete dates on the branch, keeping the newest dates up to that limit. Dates outside the window cannot be pushed. Only generated media and manifests are rotated. Unrelated paths, local files and Git history are preserved. Monitor repository size over time.

The program uploads changed blobs, builds a tree and creates one commit, then updates the branch without forcing. An interrupted upload cannot expose a partial edition. If another writer advances the branch, retry Web.Push. Identical pushes create no new commits. The branch includes `.nojekyll` and the public index. A successful push confirms the Git update. Pages deployment is asynchronous.

## Station page

[Listen to Radio Vulkan](https://genielabs.github.io/radio-vulkan/) or [copy the player HTML](https://genielabs.github.io/radio-vulkan/#embed). The standalone page uses the same remote widget as homegenie.it. It reads the live index from GitHub Pages.

Edit the website in `site/` on `main`. Pushing changes there or to the workflow runs **Sync Radio Vulkan site**.
To retry manually, use **Actions → Sync Radio Vulkan site → Run workflow** on `main`.
Keep Pages configured to deploy from the root of `gh-pages`. The workflow uses the built-in GitHub token
with Contents and Pages write permissions and requests a Pages build after syncing.

The workflow publishes the contents of `site/` at the branch root. It records managed paths in `.site-files`
so deleting a site asset also removes its published copy. Leave `index.json` and `editions/` to the news publisher.
If a new edition arrives during a push, the workflow retries on the latest revision without force-pushing.
Rider settings in `.idea/` stay local on both branches.

## Manual operations

Use the HomeGenie API under `System.Utility/RadioVulkanWeb/`.

| Command | Result |
| --- | --- |
| `Web.Push/YYYY-MM-DD` | Publish an already staged date. This makes its contents public. |
| `Web.Status` | Current state, step, date, message and update time. Changes also emit Web.Status events. |
| `Web.Prepare/YYYY-MM-DD` | Prepare an existing Italian edition. Skip a date already staged in both languages. |
| `Web.Rebuild/YYYY-MM-DD` | Replace a date, including translation and speech synthesis. May incur provider costs. |

Only one job runs at a time. A request during a job returns its status. Retry a missed date with Web.Prepare. Use Web.Rebuild after changing an already staged edition. Check for `completed` or `unchanged` with step `staged` (local) or `published` (GitHub). After a failure, check the message, correct the cause and retry.

## Static output

The program writes to `data/programs/<assigned-program-id>/web/` on the producer. Only the contents of this directory are intended for web hosting.

```text
index.json
editions/YYYY-MM-DD/
  images/01.svg
  it/edition.json
  it/01.mp3
  en/edition.json
  en/01.mp3
```

Files are numbered from 01 for each section. The index contains schemaVersion (1), languages, latest and editions (newest date first). Each edition includes day, language, period, since and tracks. Resolve each track's audio and image paths relative to its edition.json. Display text as plain text and load illustrations as images.

A new index is written only after both languages are complete. A failed translation or encoding leaves the previous edition available. Review generated content before public distribution.
