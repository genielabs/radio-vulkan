# Radio Vulkan

Radio Vulkan prepares a daily audio bulletin in Italian and English with HomeGenie.
The [Web Publisher](automation/Radio-Vulkan-Web-Publisher.hgx) is an optional automation program for the machine producing the website. Listeners do not need HomeGenie.

## Set up the publisher

1. Install Radio Vulkan with its News Publisher program. Set its language to **Italiano**, select the feeds and choose a daily schedule. Configure AI Genie and speech synthesis for the Italian edition.
2. Install FFmpeg with the libmp3lame encoder on the same host. The HomeGenie service account must be able to run `ffmpeg` through PATH.
3. Import the HGX in HomeGenie under Automation → Programs, review the code and enable it. The English voice defaults to `en_GB-alba-medium`. Confirm that this voice is available in the synthesizer.
4. Generate an Italian edition. When News Publisher emits `News.Status` with state `completed` and step `published`, Web Publisher prepares that date automatically. Only News Publisher needs a schedule.

The publisher reads News.Edition, News.Audio and News.Image through HomeGenie. It reuses the Italian narration, validates the illustrations and sends the section titles, subtitles, labels and scripts to the default AI Genie provider for translation. Sources stay attached to their original sections. English speech uses the selected voice. Both languages are encoded as mono MP3 at 64 kbps.

## Manual operations

Use the HomeGenie API under `System.Utility/RadioVulkanWeb/`.

| Command | Result |
| --- | --- |
| `Web.Status` | Current state, step, date, message and update time. Changes also emit Web.Status events. |
| `Web.Prepare/YYYY-MM-DD` | Prepare an existing Italian edition. Skip a date already staged in both languages. |
| `Web.Rebuild/YYYY-MM-DD` | Replace a date, including translation and speech synthesis. May incur provider costs. |

Only one job runs at a time. A request during a job returns its status. Retry a missed date with Web.Prepare. Use Web.Rebuild after changing an already staged edition. Check for `completed` or `unchanged` with step `staged`. After a failure, check the message, correct the cause and retry.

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

A new index is written only after both languages are complete. A failed translation or encoding leaves the previous edition available. Review generated content before public distribution. This version stages files locally. It does not push to GitHub or prune older editions.
