# Skill Issue: The Game

**Proof that luck hates you specifically.**

A free browser game I built to troll my friends. Nine challenges, played in order, almost none of which involve skill. A dealer insults you every time you lose, and he cannot be skipped.

**Play it at [nasrawi04.github.io/skill-issue](https://nasrawi04.github.io/skill-issue/).** It's free and there's no sign-up.

**Stack:** plain HTML, CSS and JavaScript. WebGL background, Web Audio sounds, `localStorage` saves, and a Supabase leaderboard. No framework, no build step, nothing to install.

| The slot machine | The dealer | Winning, somehow |
|---|---|---|
| ![Slot machine](docs/slots.jpg) | ![The dealer popup](docs/dealer.jpg) | ![Victory page](docs/victory.jpg) |

And if you somehow finish, you get this to download, with your own name and score on it:

![Certificate of Questionable Achievement](docs/certificate.jpg)

---

## The nine challenges

| # | Challenge | What you do | Real chance |
|---|---|---|---|
| 1 | The Password That Wasn't | Type exactly what it says, five times in a row | Depends on your reading |
| 2 | Jackpot? Ha, Nope | Match three symbols on the slots | See the spoilers |
| 3 | Deck of Disappointment | Find the one right card out of 52 | 1.92% per guess |
| 4 | 21 Reasons You're Broke | Beat the dealer at blackjack | About 42% per hand |
| 5 | Bet & Nay-ver Win | Pick the winning horse out of five | 20% per race |
| 6 | Five Card Funeral | Guess higher or lower, five right in a row | Depends on the cards |
| 7 | Just Roll Again Loser | Roll a double | 16.67% per roll |
| 8 | Flip & Flop | Call three coin flips in a row | 12.5% per run |
| 9 | All In. All Gone. | Red or black, one spin | 48.6% per spin |

## How it plays

- **One challenge at a time.** You can't skip ahead and you can't go back. Typing another challenge's address sends you to the one you're stuck on, with a comment about it.
- **Leave whenever you like.** The home page offers to let you "crawl back" to where you stopped.
- **The dealer.** After every loss he talks for five seconds. There is no close button and Escape does nothing.
- **Give up?** Every 5th loss on a challenge, he asks if you want to stop, quoting your real number of failures.
- **Victory page.** Your name lands letter by letter on slot reels. The dealer praises you if you made the top 10 and asks if it really mattered if you didn't. You can download a Certificate of Questionable Achievement.
- **Dare a friend.** Winners, and anyone on their 5th loss, can send a ready-made insult with their score and the link. The dealer writes it, and he has more than one.
- **Wrong links.** The 404 page is the dealer, and he blames your typing.
- **Hall of Legends.** The top 10, ranked by fewest attempts and then by fastest time.

---

## Spoilers: what the game doesn't tell you

The rules pages inside the game never mention any of this. **If you want to play it properly, play first and come back.**

<details>
<summary><b>I have finished it, or I don't care. Show me.</b></summary>

<br>

- **Winning on the slots is a trap.** The odds shown on the page are not the real ones, and the prize is a waiting screen that says **1 HOUR**.
- **The hour is really 20 seconds.** The clock counts down normally while the messages get less and less sure of themselves, then it admits the joke and lets you through. Refreshing doesn't help: you go straight back to the waiting screen.
- **The 1 in 52 card gets one guess.** Miss it and the dealer shows you the right card, lets you through, and tells everyone on the champion page. Find it and you get the only version of that page, and of the certificate, that doesn't mock you.
- **Losing on the slots is a trap too.** You are promised a 5 second wait. The clock has other plans, and refreshing or going back doesn't get you out of it. It takes longer than the winner's "hour", and then you get through anyway. The slots never stop anyone. They only waste your time.
- **Roulette is the last challenge, and losing sends you back to Challenge 4.** Challenges 5 to 9 lock again. The rules only say "you will find out".
- **Green on the roulette wheel is a free respin**, the only kind thing in the game.
- **Everything else is honest.** The cards, dice, coin, horses and wheel are plain random numbers. It only feels personal.

</details>

---

## How it's built

### One source of truth

`stats-system.js` holds the whole run: your name, how far you've got, and your attempts and time for each challenge. Every page asks it which page the player is allowed to be on, so the locking rules live in one place instead of nine.

### The leaderboard

A small Supabase database holds everyone's best run. Browsers can read the board but can't write to it. Instead, the game reports each challenge as it's beaten, and the database keeps its own clock and attempt count. It refuses skipped challenges, attempts that go down and runs that are impossibly fast. The final score comes from the database's record, not the browser's. It also checks nicknames against a private word list, seeing through tricks like numbers for letters. A bad name is refused at the start, and one that slips through has to be changed before its score appears. If Supabase can't be reached, the game quietly uses the scores saved on the device.

The game runs in the player's browser, so a determined cheat could still fake a whole run, one step at a time. Anyone who cheats at a game about luck has bigger problems.

### Popups

`popup-system.js` gives every game the same two calls:

```js
handleLoss('dice', retry);                   // the dealer, then "give up?" on every 5th loss
showWinPopup(title, message, 'next.html');   // saves the win, then Continue or quit
```

They use the browser's own `<dialog>`, so the game behind really is out of reach until the dealer has finished.

### Everything is drawn or generated

- **Sounds and music** are made in the browser with the Web Audio API. There are no audio files. The background music is an original lounge jazz loop whose vibraphone improvises, so it never plays the same way twice. When you lose, a sad trombone and a kazoo take over while the dealer talks. Lose the final game and they follow you all the way back. Browsers only allow sound after the first tap, so that is when it starts, and the sound button mutes it.
- **Icons and slot symbols** are SVG drawings in one file, `icons.js`, so they look the same on every phone.
- **The background** is a small WebGL shader.
- **The certificate** is drawn on a canvas with your name, score and date, stamped with the site's logo, and saved as a PNG.

### Phones and accessibility

- On small screens the game comes first, and the rules fold into a list you tap open.
- It respects the "reduce motion" setting, and the slot lever and popups work with a keyboard.

### Privacy

There are no accounts, cookies or trackers. Your progress is saved in your own browser. To keep the leaderboard fair, the game also sends your nickname, a random id, and how far you've got to the database as you play. Only finished runs are shown: nickname, attempts, time and date. The only other outside request is for the fonts, from Google Fonts.

---

## Files

```
index.html                 Home
the-name-game.html         Enter your name, start a run
the-password.html  …  all-gone.html    The nine challenges
jackpot-loading.html       The "1 hour" wait
normal-loading.html        The wait after losing on the slots
victory.html               Name reveal, verdict, stats, certificate
leaderboard.html           Hall of Legends
rules.html, rules-*.html   Rules, spoiler-free
about.html, contact.html   About, and the complaints department
404.html                   Shown for any wrong address

assets/css/
  style.css, pages.css, animations.css    Base styles
  polish.css               Game tables, dealer, phones. Loaded after the base styles
  slots.css, victory.css, info.css, lost.css        One page or group each

assets/js/
  stats-system.js          The run, the locking, the numbers
  popup-system.js          Dealer, give-up and win popups, sharing
  icons.js                 Every icon and slot symbol
  audio-system.js          Generated sounds
  dropdown.js              The dropdown on the complaint form
  music.js                 Background music
  leaderboard.js           Shared top 10, with a local fallback
  shader-background.js     WebGL background
  <challenge>.js           One file per challenge

supabase/leaderboard.sql   The leaderboard's tables, rules and functions
```

## Run it yourself

```bash
git clone https://github.com/Nasrawi04/skill-issue.git
```

Open `index.html` in a browser. That's all. The live version is this exact folder, served by GitHub Pages.

## What's next

- More ways for the dealer to be disappointed in you.

---

Made by **Mohammad Rahimi** · [Portfolio](https://mohammad.myscreenfolio.com) · [LinkedIn](https://www.linkedin.com/in/mohammad-rahimi-2004n) · [MyScreenFolio](https://myscreenfolio.com)
