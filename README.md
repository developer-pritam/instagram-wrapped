# Instagram Wrapped

Your year on Instagram as animated cards: likes, peak hour, longest streak, DMs, top chats, comments and saves. Plain HTML, CSS and JavaScript, no build step.

Your export is read inside the page, on your computer. Nothing is uploaded. The page only goes online for its two fonts.

## Make yours

1. In Instagram, open **Accounts Center → Your information and permissions → Export your information**. Export to your device, choose **HTML** as the format, and pick the last year as the date range. Instagram tells you when it is ready, which can take a while.
2. Unzip what you get.
3. On a computer, open [developerpritam.in/instagram-wrapped](https://developerpritam.in/instagram-wrapped) and pick the unzipped folder.

Prefer to run it yourself? Download this repo (**Code → Download ZIP**), unzip it and open `index.html`.

No export yet? Choose "See it with made-up numbers".

## Use it

- **Move around:** arrow keys, click or swipe. Hold or press space to pause.
- **Share it:** **S** or the share button turns the card on screen into a picture you can share, copy or download. If the card shows other people's names, **Hide names** there turns them into dots. The last card is one summary picture of everything, and it never includes other people's names.
- **Phone or desktop view:** on a computer it opens in a phone-shaped view. **V** or the screen button switches to full width, and the page remembers your choice.
- **Hide names:** press **H** or the eye button before you record or share your screen. It blurs the accounts and chats in the lists. Your own account, words and collection names stay visible.
- **Change the music:** replace `music.mp3` with any track. **M** mutes it. The included track was made with ElevenLabs.

## Change it

| File | What it does |
|---|---|
| `parse.js` | Reads the export and counts things |
| `cards.js` | Turns the counts into cards, and holds the made-up numbers |
| `share.js` | The card and summary pictures, the share buttons and the view switch |
| `index.html` | The look, the animation and the controls |

## Good to know

- It counts the 366 days up to your last like.
- Export times are in US Pacific time. The page converts them to your computer's time zone.
- The export must be in English. If Instagram changes its file layout, `parse.js` needs an update.
- DM totals include "liked a message" entries, and shares include every attachment, not only reels.

Not affiliated with Instagram or Meta.
