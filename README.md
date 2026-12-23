# Radio Vulkan

**Seven days. Seven shows. Eight languages.**

HomeGenie produces one scheduled show each day, from Monday's news to Sunday's bedtime story.
The [Web Publisher](automation/Radio-Vulkan-Web-Publisher.hgx) is an optional automation program for the machine producing the website. Listeners do not need HomeGenie.

## Weekly schedule

Install Radio Vulkan 1.2.0 and update Web Publisher and the player together.
In News Publisher, paste [the feeds](automation/prompts/feeds.txt) into the
RSS editor and [the scripts](automation/prompts/editorial_prompt.txt) into
the editorial prompt editor. Keep the general illustration prompt in place.
Plain files without weekday headings still apply every day.

Use one heading per weekday in both files, from `# [Monday]` through
`# [Sunday]`. Text above the first heading applies every day. At generation
time the publisher adds the block for the station's local weekday.
Put one feed URL per line. Each editorial block contains the writing brief
and these optional settings.

- `@show science` identifies the series. Include `@title en Science and the Future`
  and add a title per language, such as `@title it Scienza e Futuro`.
- `@days 7` sets the source window in days (1–365).
- `@art` adds visual directions to the shared illustration prompt.
- `@special 2026-12-24 Games under the tree` adds a line on that date only.

The writing brief asks for the show and date without a broadcast time.
It discourages repeats using up to three earlier episodes of the same
show still in local storage. Sunday ends with an original bedtime story.
The player lists dates and localized titles. Old bulletins keep their links.
Numbers distinguish multiple editions on the same date.

## Multiple editions per day

Update the website, widget (1.1.0 or later) and Web Publisher before publishing timestamped editions. Older players only recognize dates. Keep automatic publication off while upgrading.

Each new edition uses the station's local start time as its ID, for example `2026-12-21-150408` for 15:04:08. Existing IDs such as `2026-12-21` still identify the original edition. No migration is required. Use the full ID from the index wherever you see `EDITION_ID` below, including in the `day` field and deep links.

- **New edition** creates a separate entry. **Replace** updates only the latest confirmed edition of the day and keeps its ID. Both actions may incur provider costs.
- The scheduled `News.Publish` skips days that already have an edition. Manual additions use `News.New`. `News.Regenerate/EDITION_ID` rejects a stale target.
- Replacing an edition triggers a fresh web preparation. `Web.Rebuild` also keeps the same ID. Local preparation never changes the website until a push.
- Local and public retention limits count editions, including multiple editions on the same day. Set them high enough to keep the entries you need.

### Generate a past episode

Radio Vulkan 1.2.4 adds `News.GenerateAt/yyyy-MM-dd-HHmmss` to the News
Publisher API. For example, to create the Tuesday cooking show at noon
in the station's local time, call
`/api/System.Utility/RadioVulkan/News.GenerateAt/2026-12-22-120000`.
The timestamp identifies a new episode. Generation starts immediately
and may incur provider costs. Check `News.Status` for progress.

The publisher uses the selected weekday's brief and current feeds. Only
dated items in the source window up to the requested instant qualify.
Items that have disappeared from the feeds cannot be recovered.
The command rejects future or ambiguous local times, existing IDs and
dates outside the retention window. Normal retention limits still apply.
To keep the episode private, turn off automatic publishing in Web Publisher
before generating. Translation and audio preparation still run locally
using the configured providers. Run `Web.Push/EDITION_ID` only when ready.

## Set up the publisher

1. Install Radio Vulkan with its News Publisher program. Set its language to **Italiano**, select the feeds and choose a daily schedule. Configure AI Genie and speech synthesis for the Italian edition.
2. Use FFmpeg with the libmp3lame encoder. Web Publisher first asks HomeGenie for the executable via `Media.Video/service/FFmpeg.Executables`. If unavailable, it runs `ffmpeg` from the HomeGenie service PATH.
3. Import the HGX in HomeGenie under Automation → Programs, review the code and enable it. Open **Translations and Piper voices** and check the language list before generating an edition. Make sure the selected voices are available in the synthesizer.
4. Generate an Italian edition. When News Publisher emits `News.Status` with state `completed` and step `published`, Web Publisher prepares that edition automatically. Only News Publisher needs a schedule.

The publisher reads News.Edition, News.Audio and News.Image through HomeGenie. It reuses the Italian narration, validates the illustrations and sends the section titles, subtitles, labels and scripts to the default AI Genie provider for translation. Sources stay attached to their original sections. Translations run one language at a time, with one AI request per language and one synthesis per section. All tracks are encoded as mono MP3 at 64 kbps. WAV input and MP3 output travel through pipes. Only the completed MP3 is written to staging.

## Languages and recovery

The publisher creates `languages.json` in its program data folder on first setup. Edit it from the program settings. Italian is always included and uses the original audio. The default translations are:

```json
{
  "en": "en_GB-alba-medium",
  "fr": "fr_FR-siwis-medium",
  "de": "de_DE-dii-high",
  "es": "es_ES-sharvard-medium",
  "pt-BR": "pt_BR-dii-high",
  "zh-CN": "zh_CN-huayan-medium",
  "hi": "hi_IN-priyamvada-medium"
}
```

This replaces the English voice option. To keep the previous bilingual setup, use only `{"en":"en_GB-alba-medium"}` or substitute your preferred English voice. Use `{}` for Italian only. Each enabled translation may incur AI provider costs even when automatic publishing is off.

A translation or voice failure skips that language and lets the others finish. Check `Web.Status` for `partial`, the affected languages and the error message. With automatic publishing enabled, the completed languages go online together. An invalid Italian edition stops preparation.

Fix the problem and run `Web.Prepare/EDITION_ID` to resume, then `Web.Push/EDITION_ID` to update Pages. Completed translations and encoded tracks survive interruptions in the private `work/EDITION_ID/` folder. Keep it outside the web root. Changing a pending voice regenerates its audio. For a changed source, a removed language or a different voice on an already completed language, use `Web.Rebuild`. This discards checkpoints and starts over. Publishing a partial replacement removes translations absent from the replacement for that edition.

## Publish to GitHub Pages

Use the orphan branch `gh-pages` of the destination repository as the Pages source, with the site root at `/`. Keep the initial empty commit. The program writes to that branch only.

1. Set **GitHub repository** to `owner/repo` (default `genielabs/radio-vulkan`). Both manual and automatic publishing use this destination. Create a fine-grained GitHub token for this repository only. Grant **Contents → Read and write**. Obtain organization approval if required.
2. Enter the token in the Web Publisher password field in HomeGenie. Keep credentials out of the HGX, repository and API URLs.
3. Leave **Publish new editions automatically** off for the first run. Prepare an edition locally and review the result. Run `Web.Push/EDITION_ID` once ready to publish. Verify `index.json` on Pages after deployment.
4. Switch automatic publishing on to publish on new News Publisher events. Web.Prepare and Web.Rebuild always remain local. If publishing fails after staging, use Web.Push to retry without generating audio or translating again.

The default retention is seven published editions. Each push combines the selected local edition with the complete editions on the branch, keeping the newest editions up to that limit. Editions outside the window cannot be pushed. Only generated media and manifests are rotated. Unrelated paths, local files and Git history are preserved. Monitor repository size over time.

The program uploads changed blobs, builds a tree and creates one commit, then updates the branch without forcing. An interrupted upload cannot expose a partial edition. If another writer advances the branch, retry Web.Push. Identical pushes create no new commits. The branch includes `.nojekyll` and the public index. A successful push confirms the Git update. Pages deployment is asynchronous.

## Player and links

The [station](https://genielabs.github.io/radio-vulkan/) follows the latest edition. Add `?lang=hi` to prefer Hindi or use `?edition=EDITION_ID&lang=pt-BR` for a specific edition in Brazilian Portuguese. Share and Copy link include the edition ID and actual audio language. Editions outside the retention window open the latest edition. [About Radio Vulkan](https://genielabs.github.io/radio-vulkan/?edition=about) uses the Playground introduction and its own language list.

Language selection uses an explicit choice, then the browser’s preferred languages, English, or the first available language. A temporary fallback keeps the listener’s preference for the next date. Embeds can set `:language="'zh-CN'"` or `:edition="'about'"` on the player. Omit both to follow the latest edition in the visitor’s language.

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
| `Web.Push/EDITION_ID` | Publish an already staged edition. This makes its contents public. |
| `Web.Status` | Current state, step, edition ID, message and update time. Changes also emit Web.Status events. |
| `Web.Prepare/EDITION_ID` | Prepare an existing Italian edition. Resume missing translations or skip a complete edition. |
| `Web.Rebuild/EDITION_ID` | Rebuild a staged edition, including translation and speech synthesis. May incur provider costs. |

Only one job runs at a time. A request during a job returns its status. Retry a missed edition with Web.Prepare. Use Web.Rebuild after changing an already staged edition. Check for `completed` or `unchanged` with step `staged` (local) or `published` (GitHub). After a failure, check the message, correct the cause and retry.

## Static output

The program writes to `data/programs/<assigned-program-id>/web/` on the producer. Only the contents of this directory are intended for web hosting.

```text
index.json
editions/EDITION_ID/
  images/01.svg
  it/edition.json
  it/01.mp3
  en/edition.json
  en/01.mp3
  ...
```

Files are numbered from 01 for each section. The index keeps schemaVersion 1, latest and editions (newest ID first). Read `languagesByDay[EDITION_ID]` for the selected edition, falling back to `languages` for older indexes. The global list contains only languages common to every retained edition. Each edition includes day, language, period, since and tracks. Resolve each track's audio and image paths relative to its edition.json. Display text as plain text and load illustrations as images.

The index lists only complete language editions. Each language shares the same illustrations. Review generated content before public distribution.
