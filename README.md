# Instagram Wrapped

Your year on Instagram as animated cards: likes, peak hour, longest streak, DMs, top chats, comments and saves. Plain HTML, CSS and JavaScript, no build step.

Your export is read inside the page, on your computer. Nothing is uploaded. The page only goes online for its two fonts.

## Make yours

1. In Instagram, open **Accounts Center → Your information and permissions → Export your information**. Export to your device, choose **HTML** as the format, and pick the last year as the date range. Instagram tells you when it is ready, which can take a while.
2. Unzip what you get.
3. Download this repo (**Code → Download ZIP**) and unzip that too.
4. On a computer, open `index.html` and pick the unzipped export folder.

No export yet? Choose "See it with made-up numbers".

## Use it

- **Move around:** arrow keys, click or swipe. Hold or press space to pause.
- **Share it:** the last card is one summary picture you can share, copy or download. **S** or the share button jumps to it. It never includes other people's names.
- **Phone or desktop view:** on a computer it opens in a phone-shaped view. **V** or the screen button switches to full width, and the page remembers your choice.
- **Hide names:** press **H** or the eye button before you record or share your screen. It blurs the accounts and chats in the lists. Your own account, words and collection names stay visible.
- **Add music:** put a file called `music.mp3` next to `index.html`. **M** mutes it.

## Change it

| File | What it does |
|---|---|
| `parse.js` | Reads the export and counts things |
| `cards.js` | Turns the counts into cards, and holds the made-up numbers |
| `share.js` | The summary picture, its buttons and the view switch |
| `index.html` | The look, the animation and the controls |

## Good to know

- It counts the 366 days up to your last like.
- Export times are in US Pacific time. The page converts them to your computer's time zone.
- The export must be in English. If Instagram changes its file layout, `parse.js` needs an update.
- DM totals include "liked a message" entries, and shares include every attachment, not only reels.

Not affiliated with Instagram or Meta.
