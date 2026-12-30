---
tags: [memory, backend, commands, matrix, architecture]
aliases: [Commands Index, src/commands/, Command Matrix]
updated: 2026-12-09
---

# 📜 Bot Command Matrix (`src/commands/`)

> **Source Directory**: [Hoshino-Backend/src/commands](../../../Hoshino-Backend/src/commands/)
> **Directory MOC**: [[Hoshino-Backend/commands/README|Backend Commands MOC]] · **Parent**: [[Hoshino-Backend/README|Backend Root MOC]]

> [!NOTE]
> Master command matrix for all **93 commands** across 6 categories. Every command module implements `ICommand` ([[Hoshino-Backend/types/command|Command Types]]) and is dynamically loaded and dispatched by [[Hoshino-Backend/services/commandLoader|CommandLoader]].

---

## 🏗️ Single-Responsibility Command Architecture

> [!IMPORTANT]
> **Architectural Rule (One Command Purpose = One `ICommand` File)**:
> 1. **Dedicated Purpose per File**: Every distinct user-facing command or feature MUST reside in its own dedicated `.ts` file inside `src/commands/<category>/`.
> 2. **Strict Alias Policy**: The `name: string[]` array on an `ICommand` MUST only contain true synonyms/aliases for the **exact same action** (e.g., `["gacha", "pull"]`, `["squad", "party"]`, `["inventory", "bag", "materials"]`). Never bundle different commands into a single file that branches on `ctx.commandName`.
> 3. **Independent Governance & AI Dispatch**: Separating each command into its own `ICommand` module ensures:
>    - Independent enable/disable toggles in the Frontend Dashboard & Group Command Registry (`enablecmd` / `disablecmd`).
>    - Clean, self-contained `description` and `usage` entries in `.help`.
>    - Unambiguous tool/action intent selection for the `.hoshino` Agentic AI Command Dispatcher.

---

## 1. Blue Archive (`src/commands/bluearchive/`)

Category MOC: [[Hoshino-Backend/commands/bluearchive/README|bluearchive/README]] · [Directory](../../../Hoshino-Backend/src/commands/bluearchive/)

| Note | Source | Trigger Name(s) | Access | Description & Execution Logic |
| :--- | :--- | :--- | :--- | :--- |
| [[Hoshino-Backend/commands/bluearchive/gacha\|gacha]] | [gacha.ts](../../../Hoshino-Backend/src/commands/bluearchive/gacha.ts) | `gacha`, `pull` | `user` | Dynamic-rate Blue Archive gacha simulator (`1x` / `10x` pulls with guaranteed `2★+` slot, HD `3★` artwork, and Spark tracking) |
| [[Hoshino-Backend/commands/bluearchive/daily\|daily]] | [daily.ts](../../../Hoshino-Backend/src/commands/bluearchive/daily.ts) | `daily` | `user` | Claims Arona's daily Sensei work bonus (`+1,200 Pyroxenes`, `+250,000 Credits`, `Activity Reports`, and daily Raid/Bounty ticket refresh at 06:00 WIB) |
| [[Hoshino-Backend/commands/bluearchive/spark\|spark]] | [spark.ts](../../../Hoshino-Backend/src/commands/bluearchive/spark.ts) | `spark` | `user` | Exchanges Recruitment Spark Points (`baSettings.sparkCost ?? 200`) for a guaranteed `3★` student |
| [[Hoshino-Backend/commands/bluearchive/mystudent\|mystudent]] | [mystudent.ts](../../../Hoshino-Backend/src/commands/bluearchive/mystudent.ts) | `mystudent`, `students`, `pyroxene` | `user` | Sensei profile, Pyroxene balance, recruited student collection filtered by star grade (`1..5`), and detailed student + Bond inspection |
| [[Hoshino-Backend/commands/bluearchive/eleph\|eleph]] | [eleph.ts](../../../Hoshino-Backend/src/commands/bluearchive/eleph.ts) | `eleph`, `claimeleph`, `claim` | `user` | Duplicate student Eleph inventory breakdown and Eleph-to-Pyroxene conversion (`eleph`, `claim eleph [1..5\|student]`) |
| [[Hoshino-Backend/commands/bluearchive/upgrade\|upgrade]] | [upgrade.ts](../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts) | `upgrade`, `levelup`, `skillup`, `gearup`, `mystic` | `user` | Student RPG progression (`level` 1–90, `ex` 1–5, `skill` 1–10, `gear` T1–T9, `star`/`mystic`/`ue`). Exports `resolveCanonicalSensei`, `findOwnedStudentByQuery`, `resolveSenseiSquad` |
| [[Hoshino-Backend/commands/bluearchive/inventory\|inventory]] | [inventory.ts](../../../Hoshino-Backend/src/commands/bluearchive/inventory.ts) | `inventory`, `bag`, `materials` | `user` | Displays categorized upgrade materials (Reports, Blu-rays, Tech Notes, Ooparts, Equipment Blueprints) and ticket counts |
| [[Hoshino-Backend/commands/bluearchive/squad\|squad]] | [squad.ts](../../../Hoshino-Backend/src/commands/bluearchive/squad.ts) | `squad`, `party` | `user` | Configures Sensei's `4 Striker + 2 Special` tactical formation (`squad`, `squad set <students>`, `squad auto`) |
| [[Hoshino-Backend/commands/bluearchive/raid\|raid]] | [raid.ts](../../../Hoshino-Backend/src/commands/bluearchive/raid.ts) | `raid`, `boss`, `totalassault`, `grandassault` | `user` | PvE Total/Grand Assault Raid combat (`normal`..`torment`), boss guides, and leaderboards. Exports `getRaidBosses`, `getRecommendedCounter`, `getActiveWeeklyBoss`, `generateSmartMaterialDrops` |
| [[Hoshino-Backend/commands/bluearchive/weeklyboss\|weeklyboss]] | [weeklyboss.ts](../../../Hoshino-Backend/src/commands/bluearchive/weeklyboss.ts) | `weeklyboss`, `bounty` | `user` | Bounty / rotating weekly boss combat consuming `bounty` tickets for scaled Credits, `+150` Pyroxenes, and smart material drops |
| [[Hoshino-Backend/commands/bluearchive/momotalk\|momotalk]] | [momotalk.ts](../../../Hoshino-Backend/src/commands/bluearchive/momotalk.ts) | `momotalk`, `momo`, `talk`, `bond`, `affection` | `user` | Interactive MomoTalk messenger, dialogue scraping/fallback, PNG chat card rendering, Bond Rank (`1..20`), and Memorial Lobby unlock at Rank 5 |
| [[Hoshino-Backend/commands/bluearchive/duel\|duel]] | [duel.ts](../../../Hoshino-Backend/src/commands/bluearchive/duel.ts) | `duel`, `pvp`, `tactical`, `bet`, `taruhan` | `user` | Sensei-vs-Sensei Tactical Challenge PvP Duel across 3 terrains (`Street`, `Outdoor`, `Indoor`) with Pyroxene or Credit wagering |
| [[Hoshino-Backend/commands/bluearchive/hoshino\|hoshino]] | [hoshino.ts](../../../Hoshino-Backend/src/commands/bluearchive/hoshino.ts) | `hoshino`, `ojisan`, `oji-san`, `takanashi` | `user` | Autonomous Hoshino AI persona: builds live caller/group/Sensei telemetry, sends mood expression stickers, and delegates actions via `commandLoader.executeDelegatedCommand` |
| [[Hoshino-Backend/commands/bluearchive/hoshinoemote\|hoshinoemote]] | [hoshinoemote.ts](../../../Hoshino-Backend/src/commands/bluearchive/hoshinoemote.ts) | `hoshinoemote`, `hoshinoreact`, `hemote`, `emote` | `user` | Sends curated Takanashi Hoshino facial expression reaction stickers with creator attribution |
| [[Hoshino-Backend/commands/bluearchive/student\|student]] | [student.ts](../../../Hoshino-Backend/src/commands/bluearchive/student.ts) | `student`, `ba`, `murid`, `schale` | `user` | Full SchaleDB student encyclopedia profiles (school, combat role, armor/bullet types, CV, variants, and artwork) |

---

## 2. Media Downloaders (`src/commands/downloaders/`)

Category MOC: [[Hoshino-Backend/commands/downloaders/README|downloaders/README]] · [Directory](../../../Hoshino-Backend/src/commands/downloaders/)

| Note | Source | Trigger Name(s) | Access | Description & Execution Logic |
| :--- | :--- | :--- | :--- | :--- |
| [[Hoshino-Backend/commands/downloaders/youtube\|youtube]] | [youtube.ts](../../../Hoshino-Backend/src/commands/downloaders/youtube.ts) | `youtube`, `yt`, `ytmp4`, `ytmp3`, `play` | `user` | Downloads YouTube video (MP4) or audio (MP3), with instant song title search |
| [[Hoshino-Backend/commands/downloaders/tiktok\|tiktok]] | [tiktok.ts](../../../Hoshino-Backend/src/commands/downloaders/tiktok.ts) | `tiktok`, `tt`, `ttdl`, `ttmp3`, `ttaudio` | `user` | Downloads TikTok watermark-free HD video, audio MP3, or photo slides |
| [[Hoshino-Backend/commands/downloaders/spotify\|spotify]] | [spotify.ts](../../../Hoshino-Backend/src/commands/downloaders/spotify.ts) | `spotify`, `sp`, `spdl` | `user` | Downloads audio tracks from Spotify links as clear MP3 files |
| [[Hoshino-Backend/commands/downloaders/pinterest\|pinterest]] | [pinterest.ts](../../../Hoshino-Backend/src/commands/downloaders/pinterest.ts) | `pinterest`, `pin`, `pindl` | `user` | Downloads Pinterest image pins or performs keyword wallpaper/fanart searches |
| [[Hoshino-Backend/commands/downloaders/twitter\|twitter]] | [twitter.ts](../../../Hoshino-Backend/src/commands/downloaders/twitter.ts) | `twitter`, `tw`, `x`, `twdl` | `user` | Downloads videos from Twitter/X post URLs |
| [[Hoshino-Backend/commands/downloaders/facebook\|facebook]] | [facebook.ts](../../../Hoshino-Backend/src/commands/downloaders/facebook.ts) | `facebook`, `fb`, `fbdl`, `fbdown` | `user` | Downloads public Facebook videos and Reels |
| [[Hoshino-Backend/commands/downloaders/instagram\|instagram]] | [instagram.ts](../../../Hoshino-Backend/src/commands/downloaders/instagram.ts) | `instagram`, `ig`, `igdl`, `reels`, `threads` | `user` | Downloads Instagram Posts, Reels, Carousels, and Threads photos/videos |

---

## 3. Group Administration (`src/commands/group/`)

Category MOC: [[Hoshino-Backend/commands/group/README|group/README]] · [Directory](../../../Hoshino-Backend/src/commands/group/)

| Note | Source | Trigger Name(s) | InGroup | InGroupAccess | Description & Execution Logic |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [[Hoshino-Backend/commands/group/bot\|bot]] | [bot.ts](../../../Hoshino-Backend/src/commands/group/bot.ts) | `bot`, `listen` | `true` | `admin` | Toggles bot listening/responding state in the group (`on`/`off`) |
| [[Hoshino-Backend/commands/group/enablebot\|enablebot]] | [enablebot.ts](../../../Hoshino-Backend/src/commands/group/enablebot.ts) | `enablebot` | `true` | `admin` | Enables bot listening in the group |
| [[Hoshino-Backend/commands/group/disablebot\|disablebot]] | [disablebot.ts](../../../Hoshino-Backend/src/commands/group/disablebot.ts) | `disablebot` | `true` | `admin` | Disables bot listening in the group |
| [[Hoshino-Backend/commands/group/enablecmd\|enablecmd]] | [enablecmd.ts](../../../Hoshino-Backend/src/commands/group/enablecmd.ts) | `enablecmd` | `true` | `admin` | Enables group commands (`public.agent_group_commands`) |
| [[Hoshino-Backend/commands/group/disablecmd\|disablecmd]] | [disablecmd.ts](../../../Hoshino-Backend/src/commands/group/disablecmd.ts) | `disablecmd` | `true` | `admin` | Disables group commands in the group |
| [[Hoshino-Backend/commands/group/welcome\|welcome]] | [welcome.ts](../../../Hoshino-Backend/src/commands/group/welcome.ts) | `welcome` | `true` | `admin` | Toggles welcome announcements for new group members (`welcome_enabled`) |
| [[Hoshino-Backend/commands/group/goodbye\|goodbye]] | [goodbye.ts](../../../Hoshino-Backend/src/commands/group/goodbye.ts) | `goodbye` | `true` | `admin` | Toggles farewell messages for departing members (`goodbye_enabled`) |
| [[Hoshino-Backend/commands/group/kick\|kick]] | [kick.ts](../../../Hoshino-Backend/src/commands/group/kick.ts) | `kick` | `true` | `admin` | Kicks a participant from the group (requires bot admin rights) |
| [[Hoshino-Backend/commands/group/promote\|promote]] | [promote.ts](../../../Hoshino-Backend/src/commands/group/promote.ts) | `promote`, `makeadmin` | `true` | `admin` | Promotes participant(s) to Group Admin (requires bot admin rights) |
| [[Hoshino-Backend/commands/group/demote\|demote]] | [demote.ts](../../../Hoshino-Backend/src/commands/group/demote.ts) | `demote`, `unadmin` | `true` | `admin` | Demotes Group Admin(s) back to regular member (protects Bot & Owners) |
| [[Hoshino-Backend/commands/group/add\|add]] | [add.ts](../../../Hoshino-Backend/src/commands/group/add.ts) | `add`, `addmember` | `true` | `admin` | Adds user(s) into the group by international phone number or reply |
| [[Hoshino-Backend/commands/group/opengroup\|opengroup]] | [opengroup.ts](../../../Hoshino-Backend/src/commands/group/opengroup.ts) | `opengroup`, `open`, `buka` | `true` | `admin` | Opens group chat so all participants can send messages |
| [[Hoshino-Backend/commands/group/closegroup\|closegroup]] | [closegroup.ts](../../../Hoshino-Backend/src/commands/group/closegroup.ts) | `closegroup`, `close`, `tutup` | `true` | `admin` | Closes group chat to announcement-only mode (admins only) |
| [[Hoshino-Backend/commands/group/linkgroup\|linkgroup]] | [linkgroup.ts](../../../Hoshino-Backend/src/commands/group/linkgroup.ts) | `linkgroup`, `grouplink`, `invitelink` | `true` | `admin` | Fetches the group's shareable `https://chat.whatsapp.com/...` invite URL |
| [[Hoshino-Backend/commands/group/revokelink\|revokelink]] | [revokelink.ts](../../../Hoshino-Backend/src/commands/group/revokelink.ts) | `revokelink`, `resetlink`, `revokeinvite` | `true` | `admin` | Resets the group invite link, invalidating previous invite URLs |
| [[Hoshino-Backend/commands/group/ephemeral\|ephemeral]] | [ephemeral.ts](../../../Hoshino-Backend/src/commands/group/ephemeral.ts) | `ephemeral`, `disappearing` | `true` | `admin` | Inspects or configures group disappearing messages timer (`off`, `24h`, `7d`, `90d`) |
| [[Hoshino-Backend/commands/group/joinrequests\|joinrequests]] | [joinrequests.ts](../../../Hoshino-Backend/src/commands/group/joinrequests.ts) | `joinrequests`, `joinlist`, `pendingjoin` | `true` | `admin` | Lists pending group join requests awaiting admin approval |
| [[Hoshino-Backend/commands/group/approve\|approve]] | [approve.ts](../../../Hoshino-Backend/src/commands/group/approve.ts) | `approve`, `approvejoin` | `true` | `admin` | Approves `all` or specified pending group join requests |
| [[Hoshino-Backend/commands/group/reject\|reject]] | [reject.ts](../../../Hoshino-Backend/src/commands/group/reject.ts) | `reject`, `rejectjoin` | `true` | `admin` | Rejects `all` or specified pending group join requests |
| [[Hoshino-Backend/commands/group/hidetag\|hidetag]] | [hidetag.ts](../../../Hoshino-Backend/src/commands/group/hidetag.ts) | `hidetag`, `ht` | `true` | `admin` | Broadcasts text or media silently mentioning every group participant |
| [[Hoshino-Backend/commands/group/tagall\|tagall]] | [tagall.ts](../../../Hoshino-Backend/src/commands/group/tagall.ts) | `tagall`, `everyone`, `mentionall` | `true` | `admin` | Lists and mentions all group participants visibly in one message |
| [[Hoshino-Backend/commands/group/antilink\|antilink]] | [antilink.ts](../../../Hoshino-Backend/src/commands/group/antilink.ts) | `antilink` | `true` | `admin` | Toggles passive Anti-Link auto-deletion for non-admin URLs (`anti_link_enabled`) |
| [[Hoshino-Backend/commands/group/antidelete\|antidelete]] | [antidelete.ts](../../../Hoshino-Backend/src/commands/group/antidelete.ts) | `antidelete`, `antirevoke` | `false` | `admin` (group) / `owner` (DM/LID) | Toggles per-chat hybrid Anti-Delete alerts (DB text recovery + cached media resend or warning) (`anti_delete_enabled`) |
| [[Hoshino-Backend/commands/group/antitoxic\|antitoxic]] | [antitoxic.ts](../../../Hoshino-Backend/src/commands/group/antitoxic.ts) | `antitoxic`, `wordfilter`, `toxicfilter` | `true` | `admin` | Toggles Anti-Toxic word filter and customizes blocked word dictionary (`anti_toxic_enabled`) |
| [[Hoshino-Backend/commands/group/setwelcome\|setwelcome]] | [setwelcome.ts](../../../Hoshino-Backend/src/commands/group/setwelcome.ts) | `setwelcome` | `true` | `admin` | Customizes or resets group welcome greeting template (`{user}`, `{group}`, `{count}`) |
| [[Hoshino-Backend/commands/group/setgoodbye\|setgoodbye]] | [setgoodbye.ts](../../../Hoshino-Backend/src/commands/group/setgoodbye.ts) | `setgoodbye` | `true` | `admin` | Customizes or resets group goodbye farewell template (`{user}`, `{group}`, `{count}`) |
| [[Hoshino-Backend/commands/group/note\|note]] | [note.ts](../../../Hoshino-Backend/src/commands/group/note.ts) | `note`, `notes`, `faq` | `true` | `user` | Retrieves or lists persistent Group Note / FAQ entries |
| [[Hoshino-Backend/commands/group/addnote\|addnote]] | [addnote.ts](../../../Hoshino-Backend/src/commands/group/addnote.ts) | `addnote`, `setnote`, `addfaq` | `true` | `admin` | Creates or updates a persistent Group Note / FAQ entry |
| [[Hoshino-Backend/commands/group/delnote\|delnote]] | [delnote.ts](../../../Hoshino-Backend/src/commands/group/delnote.ts) | `delnote`, `rmnote`, `delfaq` | `true` | `admin` | Deletes a persistent Group Note / FAQ entry |
| [[Hoshino-Backend/commands/group/delete\|delete]] | [delete.ts](../../../Hoshino-Backend/src/commands/group/delete.ts) | `delete`, `del` | `true` | `admin` | Deletes a replied message in the group (requires bot admin rights) |
| [[Hoshino-Backend/commands/group/autodelete\|autodelete]] | [autodelete.ts](../../../Hoshino-Backend/src/commands/group/autodelete.ts) | `autodelete` | `true` | `admin` | Adds a user to the auto-delete target list strictly for this group (`public.agent_autodeletes`) |
| [[Hoshino-Backend/commands/group/disableautodelete\|disableautodelete]] | [disableautodelete.ts](../../../Hoshino-Backend/src/commands/group/disableautodelete.ts) | `disableautodelete` | `true` | `admin` | Removes a user from the auto-delete target list in this group |
| [[Hoshino-Backend/commands/group/cooldown\|cooldown]] | [cooldown.ts](../../../Hoshino-Backend/src/commands/group/cooldown.ts) | `cooldown`, `antispam` | `true` | `user`/`admin` | Checks quota status or configures group anti-spam sliding window rate limiter, quota, and auto-blacklist |

---

## 4. Utility & Media Tools (`src/commands/utility/`)

Category MOC: [[Hoshino-Backend/commands/utility/README|utility/README]] · [Directory](../../../Hoshino-Backend/src/commands/utility/)

| Note | Source | Trigger Name(s) | Access | Description & Execution Logic |
| :--- | :--- | :--- | :--- | :--- |
| [[Hoshino-Backend/commands/utility/poll\|poll]] | [poll.ts](../../../Hoshino-Backend/src/commands/utility/poll.ts) | `poll`, `polling`, `vote` | `user` | Creates native single/multi-choice WhatsApp Polls with persistent `messageSecret` |
| [[Hoshino-Backend/commands/utility/pollresult\|pollresult]] | [pollresult.ts](../../../Hoshino-Backend/src/commands/utility/pollresult.ts) | `pollresult`, `pollresults`, `hasilpoll` | `user` | Aggregates decrypted Poll vote counts and voter `@mentions` |
| [[Hoshino-Backend/commands/utility/event\|event]] | [event.ts](../../../Hoshino-Backend/src/commands/utility/event.ts) | `event`, `acara`, `jadwal` | `user` | Schedules native WhatsApp Events with optional call links and RSVP persistence |
| [[Hoshino-Backend/commands/utility/eventresult\|eventresult]] | [eventresult.ts](../../../Hoshino-Backend/src/commands/utility/eventresult.ts) | `eventresult`, `eventrsvp`, `hasilevent` | `user` | Shows Going/Maybe/Not Going RSVP tallies and participant `@mentions` |
| [[Hoshino-Backend/commands/utility/pinmsg\|pinmsg]] | [pinmsg.ts](../../../Hoshino-Backend/src/commands/utility/pinmsg.ts) | `pinmsg`, `pinmessage`, `sematkan` | `user` | Pins a replied chat message (`24h`, `7d`, `30d`) via flat `PinInChat` |
| [[Hoshino-Backend/commands/utility/unpinmsg\|unpinmsg]] | [unpinmsg.ts](../../../Hoshino-Backend/src/commands/utility/unpinmsg.ts) | `unpinmsg`, `unpinmessage`, `lepaspin` | `user` | Unpins a replied message via `PinInChat.Type.UNPIN_FOR_ALL` |
| [[Hoshino-Backend/commands/utility/album\|album]] | [album.ts](../../../Hoshino-Backend/src/commands/utility/album.ts) | `album`, `carousel` | `user` | Bundles 2–10 direct image/video URLs into a native WhatsApp media album |
| [[Hoshino-Backend/commands/utility/qc\|qc]] | [qc.ts](../../../Hoshino-Backend/src/commands/utility/qc.ts) | `qc`, `quote`, `quotesticker` | `user` | Generates a WhatsApp Quote Chat Bubble sticker from text or replied message (`--dark`/`--light`) |
| [[Hoshino-Backend/commands/utility/brat\|brat]] | [brat.ts](../../../Hoshino-Backend/src/commands/utility/brat.ts) | `brat`, `bratsticker` | `user` | Generates a minimalist Brat typography sticker (`--dark` inverted variant supported) |
| [[Hoshino-Backend/commands/utility/btntest\|btntest]] | [btntest.ts](../../../Hoshino-Backend/src/commands/utility/btntest.ts) | `btntest`, `testbutton`, `testbtn`, `buttontest` | `user` | Sends interactive button test messages (`quick`, `cta`, `list`, `singleselect`, `legacy`, `carousel`, `all`) and reports button callback diagnostics |
| [[Hoshino-Backend/commands/utility/remind\|remind]] | [remind.ts](../../../Hoshino-Backend/src/commands/utility/remind.ts) | `remind`, `reminder`, `ingatkan`, `reminders` | `user` | Schedules, lists, or cancels PostgreSQL-backed persistent reminders |
| [[Hoshino-Backend/commands/utility/afk\|afk]] | [afk.ts](../../../Hoshino-Backend/src/commands/utility/afk.ts) | `afk`, `away` | `user` | Enables persistent AFK mode with optional reason and auto-reply on mentions/replies |
| [[Hoshino-Backend/commands/utility/soundsticker\|soundsticker]] | [soundsticker.ts](../../../Hoshino-Backend/src/commands/utility/soundsticker.ts) | `soundsticker`, `ssticker`, `ss`, `stikersuara`, `stickeraudio` | `user` | Converts audio-bearing videos into native WhatsApp Sound Stickers (`field 134`) |
| [[Hoshino-Backend/commands/utility/sticker\|sticker]] | [sticker.ts](../../../Hoshino-Backend/src/commands/utility/sticker.ts) | `sticker`, `s` | `user` | Converts images/videos/GIFs to WhatsApp WebP stickers with custom flags |
| [[Hoshino-Backend/commands/utility/swm\|swm]] | [swm.ts](../../../Hoshino-Backend/src/commands/utility/swm.ts) | `swm`, `take`, `wm`, `steal`, `renamepack` | `user` | Rewrites sticker EXIF pack metadata while preserving Sound Sticker audio |
| [[Hoshino-Backend/commands/utility/toimg\|toimg]] | [toimg.ts](../../../Hoshino-Backend/src/commands/utility/toimg.ts) | `toimg`, `topng`, `stickertoimg` | `user` | Converts WhatsApp stickers back into PNG images |
| [[Hoshino-Backend/commands/utility/tovideo\|tovideo]] | [tovideo.ts](../../../Hoshino-Backend/src/commands/utility/tovideo.ts) | `tovideo`, `tomp4`, `togif` | `user` | Converts animated stickers or Sound Stickers into H.264 MP4/GIF (with audio) |
| [[Hoshino-Backend/commands/utility/toaudio\|toaudio]] | [toaudio.ts](../../../Hoshino-Backend/src/commands/utility/toaudio.ts) | `toaudio`, `tomp3`, `extractaudio` | `user` | Extracts `audio/mpeg` MP3 from videos, Voice Notes, or Sound Stickers |
| [[Hoshino-Backend/commands/utility/tovn\|tovn]] | [tovn.ts](../../../Hoshino-Backend/src/commands/utility/tovn.ts) | `tovn`, `ptt`, `voicenote` | `user` | Converts audio, video, or Sound Sticker audio into Ogg/Opus Voice Note |
| [[Hoshino-Backend/commands/utility/toptv\|toptv]] | [toptv.ts](../../../Hoshino-Backend/src/commands/utility/toptv.ts) | `toptv`, `ptv`, `videonote` | `user` | Converts videos or animated stickers into circular `512x512` Video Notes (`ptv: true`) |
| [[Hoshino-Backend/commands/utility/getpp\|getpp]] | [getpp.ts](../../../Hoshino-Backend/src/commands/utility/getpp.ts) | `getpp`, `pp`, `avatar`, `pfp` | `user` | Fetches HD WhatsApp profile pictures for users, numbers, or groups |
| [[Hoshino-Backend/commands/utility/cekwa\|cekwa]] | [cekwa.ts](../../../Hoshino-Backend/src/commands/utility/cekwa.ts) | `cekwa`, `checkwa`, `iswa`, `onwa` | `user` | Verifies phone registration via `onWhatsApp` and flags Business accounts |
| [[Hoshino-Backend/commands/utility/bio\|bio]] | [bio.ts](../../../Hoshino-Backend/src/commands/utility/bio.ts) | `bio`, `about`, `whois`, `fetchstatus` | `user` | Inspects WhatsApp About/Bio status, Business Profile, and avatar preview |
| [[Hoshino-Backend/commands/utility/channelinfo\|channelinfo]] | [channelinfo.ts](../../../Hoshino-Backend/src/commands/utility/channelinfo.ts) | `channelinfo`, `newsletter`, `chinfo`, `saluran` | `user` | Fetches WhatsApp Channel metadata from invite URLs or `@newsletter` JIDs |
| [[Hoshino-Backend/commands/utility/whatanime\|whatanime]] | [whatanime.ts](../../../Hoshino-Backend/src/commands/utility/whatanime.ts) | `whatanime`, `sauce`, `traceanime` | `user` | Reverse search anime scenes via Trace.moe |
| [[Hoshino-Backend/commands/utility/qrcode\|qrcode]] | [qrcode.ts](../../../Hoshino-Backend/src/commands/utility/qrcode.ts) | `qrcode`, `qr` | `user` | Generates QR code images from text or URLs |
| [[Hoshino-Backend/commands/utility/math\|math]] | [math.ts](../../../Hoshino-Backend/src/commands/utility/math.ts) | `math`, `calc` | `user` | Evaluates scientific mathematical expressions |
| [[Hoshino-Backend/commands/utility/ai\|ai]] | [ai.ts](../../../Hoshino-Backend/src/commands/utility/ai.ts) | `ai`, `ask`, `gemini`, `gpt` | `user` | Neutral General AI assistant powered by Google Gemini (isolated from Hoshino roleplay persona & memory) |
| [[Hoshino-Backend/commands/utility/ping\|ping]] | [ping.ts](../../../Hoshino-Backend/src/commands/utility/ping.ts) | `ping` | `user` | Tests bot response latency and uptime |
| [[Hoshino-Backend/commands/utility/help\|help]] | [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts) | `help`, `menu` | `user` | Renders a dynamic command menu filtered by caller permissions using bulk SQL queries |

---

## 5. Anime Waifu (`src/commands/waifuImages/`)

Category MOC: [[Hoshino-Backend/commands/waifuImages/README|waifuImages/README]] · [Directory](../../../Hoshino-Backend/src/commands/waifuImages/)

| Note | Source | Trigger Name(s) | Access | Description & Execution Logic |
| :--- | :--- | :--- | :--- | :--- |
| [[Hoshino-Backend/commands/waifuImages/sfw\|sfw]] | [sfw.ts](../../../Hoshino-Backend/src/commands/waifuImages/sfw.ts) | `sfw`, `waifu` | `user` | Fetches random or tagged SFW anime art from NekosAPI |
| [[Hoshino-Backend/commands/waifuImages/nsfw\|nsfw]] | [nsfw.ts](../../../Hoshino-Backend/src/commands/waifuImages/nsfw.ts) | `nsfw` | `user` | Fetches random or tagged NSFW anime images |

---

## 6. Bot Owner (`src/commands/owner/`)

Category MOC: [[Hoshino-Backend/commands/owner/README|owner/README]] · [Directory](../../../Hoshino-Backend/src/commands/owner/)

| Note | Source | Trigger Name(s) | Access | Description & Execution Logic |
| :--- | :--- | :--- | :--- | :--- |
| [[Hoshino-Backend/commands/owner/blacklist\|blacklist]] | [blacklist.ts](../../../Hoshino-Backend/src/commands/owner/blacklist.ts) | `blacklist`, `blockuser` | `owner` | Blocks a user from bot commands and syncs WhatsApp contact block (`updateBlockStatus`) |
| [[Hoshino-Backend/commands/owner/botprofile\|botprofile]] | [botprofile.ts](../../../Hoshino-Backend/src/commands/owner/botprofile.ts) | `botprofile`, `setbotprofile` | `owner` | Updates the bot WhatsApp account's avatar, About/Bio status, or push name |
| [[Hoshino-Backend/commands/owner/buttonmode\|buttonmode]] | [buttonmode.ts](../../../Hoshino-Backend/src/commands/owner/buttonmode.ts) | `buttonmode`, `btnmode`, `uimode` | `owner` | Toggles per-agent interactive button menus vs Legacy text mode and Hybrid edit/replace panel behavior |
| [[Hoshino-Backend/commands/owner/privacy\|privacy]] | [privacy.ts](../../../Hoshino-Backend/src/commands/owner/privacy.ts) | `privacy`, `privasi`, `waprivacy` | `owner` | Inspects & updates WhatsApp privacy controls and Anti-Call/Auto-Read/Status automations |
| [[Hoshino-Backend/commands/owner/story\|story]] | [story.ts](../../../Hoshino-Backend/src/commands/owner/story.ts) | `story`, `poststatus`, `wastatus` | `owner` | Publishes text, photo, video, or audio WhatsApp Status updates (`status@broadcast`) |
| [[Hoshino-Backend/commands/owner/whitelist\|whitelist]] | [whitelist.ts](../../../Hoshino-Backend/src/commands/owner/whitelist.ts) | `whitelist`, `unblockuser` | `owner` | Removes a user from bot blacklist and unblocks on WhatsApp |
| [[Hoshino-Backend/commands/owner/broadcast\|broadcast]] | [broadcast.ts](../../../Hoshino-Backend/src/commands/owner/broadcast.ts) | `broadcast`, `bc`, `bcgc`, `bcall` | `owner` | Rate-limited owner announcement broadcast with `--gc`/`--pc`/`--all`, `--preview`, and `--delay` jitter |
