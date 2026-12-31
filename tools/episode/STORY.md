# X: Born to Rocket: series bible and daily log

Vertical Instagram Reels on @brickspeed_official. One episode a day, choose-your-path: every episode ends
with an A/B choice and the most-voted path in the comments becomes the next episode (0 votes = A, owner's rule from 17 Dec; random on a tie).

## World
Every car has its own ability, and they all race to become the ultimate champion.

| Car | Ability | Look | Personality |
|-----|---------|------|-------------|
| X | ROCKET | white/silver Legendary car with red fins and a rocket booster (Higgsfield GLB `x`) | brand new, eager, his rocket doesn't work yet |
| Blaze | TURBO | orange hot-rod (GLB `blaze`) | cocky, laughs a lot, Shifter's buddy |
| Shifter | GEARS | dark green muscle car (GLB `shifter`) | cool, sly, laughs with Blaze |

Setting so far: a night-time maker workshop. X was 3D-printed on the printer bed. Since EP2 X has an orange booster (printed onto his rocket end) and his rocket works.
Note for scenes: X's model faces local +z (his rocket end is -z); Blaze and Shifter face -z. See ep2.js (headlights moved to X's front).
In the assembled episodes (ep7.js/ep8.js) buildCar normalises this: every car rig's forward is (-sin yaw, -cos yaw), and cf(car,[right,up,forward]) puts a camera in front of the car's face (X's face is the red nose disc).

## Direction and detail (owner, 18 Dec: from EP7 on)
- **Read and follow tools/episode/DIRECTING.md for every episode**: storyboard first (epN/storyboard.md), a wide establishing shot to open
  and re-establish every 6-8 s, at least 8 different shot types per episode with no two of the same type in a row, rich detail on every
  prop and set (no plain boxes), consistent characters, key + fill + rim light with atmosphere, and a music cue with an arc.
- **The Collector's claw is tools/episode/claw_v2.js** (owner: the old gripper was "really bad"). Concatenate it into epN.js and use
  CL2build() / CL2pose(); never use the old box claw from ep5/ep6.

## Voice cast (ElevenLabs, model eleven_v4, one take per character per episode; from EP7 on, keep these)
| Who | voice_id | Voice | Notes |
|-----|----------|-------|-------|
| Narrator | `7tRwuZTD1EWi6nydVerp` | Johnny Boy - Action Story Narrator | recap, "Last time...", A/B question |
| X | `467tX2b9Bky3cD6jXpNa` | Max - USA Energetic Animated Cartoon | eager, warm |
| Blaze | `SOYHLrjzK2X1ezoPC6cr` | Harry - Fierce Warrior | cocky |
| Shifter | `BD0Vhxn8UB99dnOFbsR9` | Jacob L. - Laid-Back California Surfer (library copy) | sly, relaxed; the workspace copy `p2Kto0s92VEbu5hZ2jD8` was disabled by its owner on 20 Dec, this is the same voice from the voice library |
| Hunter | `N2lVS1w4EtoT3dr4eOWO` | Callum - Husky Trickster | + robot tint in humanize_vo.py |
| The Collector | `WzVKtqQpTUUQ2JNx8YxI` | Silas - Weathered Villain | quiet menace; room 'speaker' when he talks through the claw |
| Rally | `AOEQx6YwXBHmXRW8ezwx` | Zac V2 (young Australian) | from EP9; weak while grey, bright once his RALLY is back |
(EP4-EP6 used other voices that were not recorded; EP7 set this cast.)

## Season arc (owner OK'd 18 Dec)
- The Collector steals cars' ABILITIES: a stolen car turns grey and powerless; its ability glows as an orb in a glass tube around his machine, THE ENGINE.
  Tubes so far: RALLY, SIREN, SLOW TIME, SMOOTH, SKY LAUNCH, FLIP, and an EMPTY one labelled ROCKET (the last piece he needs).
- His army: GRABBERS (mini claw-bots, CL2grabber in claw_v2.js). His face is never fully shown yet: a giant tyre, a chrome grille, one big claw-style eye.
- Twist to build to (around EP10): the Collector is X-0, a failed earlier print from the same printer whose rocket never worked.
- X's rocket levels up (orange -> blue -> final form) but overheats; Blaze goes from rival to real friend; one hidden clue per episode; finale race at Neon City.
- Every episode cross-cuts two storylines (heroes <-> Collector), owner's request 18 Dec.

## Track episodes (owner's rules)
- When the story goes to a race track, film it **cinematic** (staged like ep1.js / ep2.js: exact moves, our own cameras), not raw gameplay.
- Use **different camera angles** all the time: low kerb-level shots, helicopter/overhead, side tracking, in-front-looking-back, behind-the-car chase, wide crowd shots, close-ups on faces/headlights.
- Always **6 to 8 NPC cars** on the track as side characters (from the game's Higgsfield cars below), with small reactions of their own, not just background.
- Tracks in the game (tester/index.html MAPS): Brick Ring, Sunset Speedway, Brick Canyon, Frost Canyon, Sky Bridge, Hill Rush, Neon City, Midnight Drift, Queens.
- The track code is private to the game's scope: to build an episode on a track, add one small read-only hook in tester/index.html that exposes the track builder and scene to the episode script (no change for players).

## Other cars available as NPCs / new cast (Higgsfield GLBs already in the game, BSGLB ids)
bomber (TRAP), chase (TRACTOR), chrono (SLOW TIME), elf (TANGLE), glider (SMOOTH), hunter (LOCK ON), police (SIREN), rally (RALLY), reindeer (HOP), rewind (TIME BACK), santa (SLEIGH), skydrive (SKY LAUNCH), snowman (SNOWBALL), starter (LAUNCH), swap (SWAP), techno (FLIP).

## Pre-made episodes
- **EP3, path A ("Midnight Race")** is already made (13 Dec): tools/episode/ep3.js (workshop challenge -> Midnight Drift track via the BSTRACK hook in tester/index.html, 7 NPCs: Techno flips, Glider + Rally flash, Bomber laughs, Chrono watches, Hunter's red lock-on, Starter's countdown lights; one-lap race with lead changes, Shifter's drift, Blaze's TURBO, X's FULL ROCKET, overheating booster, side by side to the line), ep3_sound.py, narration take (ep3a/vo_words.json; recap lines come from EP2's take), cut script ep3a/reel_ep3a.py, caption ep3a/caption.txt. Frames are rendered with EP_GLBS=x,blaze,shifter,techno,glider,rally,starter,bomber,chrono,hunter.
  If EP2's vote is A: only add the TOP COMMENT part ("Last time... you chose:" + card + voiced reply, generated as one short ElevenLabs take) after the title card, re-cut, and send it for approval. New A/B: A = keep the rocket ON (win it all or blow up), B = turn it OFF and trust his wheels.
  If EP2's vote is B (hide the rocket): make EP3 for path B as usual and keep this one for later.

## Episodes
| Ep | Path chosen | What happens | A | B | Votes | Posted |
|----|-------------|--------------|---|---|-------|--------|
| 1 | (start) | X is printed, a power surge wakes him, his rocket fizzles, Blaze and Shifter laugh | Train in secret and fix his rocket | Challenge Blaze and Shifter to a race | A (owner's pick, made right after EP1); comments: A 2 votes (enri_kke12, nathanisbacklol), B 0 | 2026-12-13 12:24 https://www.instagram.com/reel/Dg4w8O8MWGz/ (media id 18057971999810564) |
| 2 | A: train in secret | Night, the rivals sleep; the printer prints X a booster; tests: cough, jolt, FULL ROCKET + spin-stop; the noise wakes Blaze and Shifter, they roll up to him | Race them right now | Hide the rocket and keep it secret | B 2 - A 0 (14 Dec 15:37; 4 comments, 30 likes) | 2026-12-13 18:01 https://www.instagram.com/reel/Dg5XbsJBbh9/ (media id 18137601232665822) |
| 3 | B: hide the rocket (B 2 - A 0, 14 Dec 12:18) | POSTED: "The Cover-Up" - X hides the booster under a cardboard box, a hiccup flame gives him away, Blaze and Shifter laugh it off, but Hunter saw everything through the window | Go out and face Hunter | Wake Blaze and Shifter for help | A by owner (15 Dec 08:50, EP3 had 0 comments) | 14 Dec 18:01 https://www.instagram.com/reel/Dg78QengY6b/ (media 18132587326907610) |
| 4 | A: face Hunter (owner pick; made 14 Dec with talking cars) | POSTED: "The Hunter's Trail" - X climbs a ruler to the window, rocket-jumps off the ledge, follows red tracks to Hunter's flowerpot lair: pin board of cars with abilities, some MISSING, X circled, centre: THE COLLECTOR. Hunter: "I'm not hunting you... your rocket is next." | Team up with Hunter | Race home and warn Blaze and Shifter | A by owner (15 Dec 08:50); comments: A 0 - B 0 (15 Dec 15:37; 0 comments, 4 likes) | 15 Dec 08:53 https://www.instagram.com/reel/Dg9iVVlMZ9S/ (media 18137654413770232) |
| 5 | A: team up with Hunter (owner pick) | POSTED (new short format, 35 s): "Partners" - cold open: the Collector's claw truck snatches Rally off the track. X + Hunter team up, Hunter LOCK ON marks the claw, X ROCKET smashes it, Rally freed. Collector drops a circled photo of Blaze. | Chase the Collector | Get Blaze to safety | B by owner (15 Dec 20:10); comments: A 0 - B 0 (16 Dec 15:37; 0 comments, 3 likes); A 0 - B 0 (17 Dec 15:37; 1 comment, no vote, 3 likes) → A by the 0-votes rule, but owner kept EP6 as B (17 Dec) | 15 Dec 20:11 https://www.instagram.com/reel/Dg-v6nagqvs/ (media 17982315093148916) |
| 6 | B: get Blaze to safety (owner pick) | POSTED: "Wake Up, Blaze" - X wakes Blaze as the Collector's claw comes, everyone hides in the FRAGILE box, Shifter sneezes, Blaze: "You saved my bumper, rookie", X: "So... partners?", Hunter: "He'll be back. And he's not alone." | Set a trap for the Collector | Find his hideout | A 0 - B 0 (18 Dec 15:37; 0 comments, 29 likes) → A by the 0-votes rule; owner: make A (18 Dec) | 17 Dec 23:19 https://www.instagram.com/reel/DhEPFpqCV7S/ (media 18046720310838062) |
| 7 | A: set a trap (0 votes, owner said make A) | "The Trap" (made 18 Dec, cross-cut): cold open in the Collector's lair (the Engine, ability tubes, grey Rally, empty ROCKET tube, live feed of X). Workshop: tape-star trap, Blaze as bait, Hunter's LOCK ON, X: "if he takes you... it's my fault" / Blaze: "Then don't let him." Lair: "Bring me the rocket", Grabbers wake. Claw comes, trap springs, X rams it: caught! Then its eye wakes: "Cute trap. But you didn't catch me... I caught YOU." Grabbers pour in. | Rip out the tracker and follow it to the hideout | Hack the claw and use it against him | A 0 - B 0 (19 Dec 15:38; 0 comments, 0 likes); A 0 - B 0 (20 Dec 15:37; 0 comments, 0 likes); A 0 - B 0 (21 Dec 15:38; 0 comments, 0 likes) → A by the 0-votes rule | 18 Dec 20:08 https://www.instagram.com/reel/DhGeB8LToUn/ (media 18114092965917575); posted the ACTION re-cut (ep7/reel_ep7_action.py, 65 s) |
| 8 | A: rip out the tracker and follow it (A 0 - B 0, A by the 0-votes rule) | "The Hideout" (made 20 Dec, cross-cut, ep8.js via build_ep8.py): Hunter's LOCK ON finds the tracker on the trapped claw, X's FULL ROCKET rams it out and every Grabber powers down; the chip lands taped to X's bumper ("it's stuck on me" / "then you lead the way, rocket boy"). Lair: the Collector watches the blip ("Yes... follow it, little rocket."). Off the ledge, through the garden, Blaze: "whatever's down there, we go in together" / X: "Together." A glowing drain grate, a duct into the lair: the Engine, grey Rally, the tubes; clue: a dusty printer plate scratched X-0. The ROCKET tube lights, the gate slams, the eye opens: "Welcome home." No top comment (EP7 had 0 comments). | Free Rally and the stolen cars | Smash the Engine | A 0 - B 0 (22 Dec 15:37; 0 comments, 2 likes); A 0 - B 0 (23 Dec 15:37; 0 comments, 3 likes); A 0 - B 0 (24 Dec 15:37; 0 comments, 3 likes); A 0 - B 0 (26 Dec 15:38; 0 comments, 3 likes); A 0 - B 0 (27 Dec 15:39; 0 comments, 3 likes); A 0 - B 0 (28 Dec 15:38; 0 comments, 4 likes); A 0 - B 0 (29 Dec 15:38; 0 comments, 4 likes); A 0 - B 0 (30 Dec 15:39; 0 comments, 4 likes); A 0 - B 0 (31 Dec 15:38; 0 comments, 4 likes) → A by the 0-votes rule | 21 Dec 18:13 https://www.instagram.com/reel/DhN_NkaPRSL/ (media 18142366906648334); re-rendered from ep8.js with the original voice takes (EP_GLBS=x,blaze,shifter,hunter,rally), final on reel-media ep8/final.mp4 |
| 9 | A: free Rally and the stolen cars (A 0 - B 0, A by the 0-votes rule) | "Nobody Left Behind" (made 22 Dec, all in the lair, ep9.js via build_ep9.py): the Collector wakes 21 Grabbers ("So... you came for the grey one."); Blaze's TURBO leads them round in a conga line, Shifter's GEARS spin bowls them over ("Ha! Strike!"); Hunter's LOCK ON finds the hook latch, X rocket-jumps and knocks it open, Rally drops; LOCK ON on the RALLY tube, X smashes the glass, the orb flies home and Rally gets his colour back ("You... came back for me?" / "Nobody gets left behind."). Clue: cages with grey SIREN, SMOOTH, FLIP cars and a blueprint "PROJECT X-0 - ROCKET: FAILED". Twist: "Go on. Free him. I only need... ONE." The ROCKET tube's red beam locks on X's booster and pulls his rocket flame out. No top comment (EP8 had 0 comments). Rally's first lines (new voice). | Blaze tows X out with TURBO | Free the other stolen cars to fight back | | |

## Format of every episode (Reels cut)
- 30 to 40 s, 1080x1920, 24 fps. No shot longer than 2 s (fast cuts, punch-ins).
- **Episode order (from EP3 on, owner's call):** recap intro ("In this world..." + car tags) -> title card "Episode N" -> narrator says "Last time... you chose:" -> the TOP COMMENT card pops in -> our voiced reply (this replaces the old "you chose A: ..." segment) -> the story -> A/B question.
- **TOP COMMENT card** (from EP3 on): the most-liked comment on the previous episode (topcomment.pick: owner's own comments, replies, links/contact details are skipped; ties go to the earliest), shown with @username, the text (4 lines max, cut with "…") and its likes, for about 3.7 s over two blurred frames, then the story. If a top comment is mean, hateful, sexual, or names/targets a private person, skip it and take the next one. If there is no comment, skip the card.
- **We reply to the top comment like a human** (from EP3 on): right after the card pops in, a dark "@brickspeed_official replied" bubble appears under it and the narrator says the reply out loud (narration order: recap, then "Last time... you chose:" (VOL part 'toplead', with captions), then the reply (VOL part 'top'); no captions for it, the bubble shows it). Style: warm, playful, a little self-aware, reacts to what the comment actually says (owner's example for a huge list: "Oh wow... that is a BIG comment. The whole universe's power, huh? I think we're a bit too early for that. Hahaha!"). Keep it short, about 10-15 words (about 4-5 s), so the opener stays under about 6 s. Never mock the person, never promise things the show won't do, no personal details.
- Starts with the recap: "In this world, every car has its own ability, and they all race to become the ultimate champion!"
  over quick shots of the cars with name + ability tags, then the title card "X: Born to Rocket · Episode N".
  (EP2 had a "Last time... you chose" segment; from EP3 on the top-comment reply takes its place.)
- Narration: ElevenLabs voice "Johnny Boy - Action Story Narrator", voice_id `7tRwuZTD1EWi6nydVerp`, model `eleven_v4`,
  generations_count 1. Word timings from the result drive the captions.
- Burned-in captions (Poppins Bold, yellow keywords), synced sound effects, A/B choice cards, "Comment A or B".
- Instagram caption: short hook + "Comment A or B" + the two options + hashtags (see ep1/caption.txt).

## Pipeline
1. `python3 -m http.server 8777` in the repo root.
2. Write `tools/episode/epN.js` (same EP.init / EP.render(t) / EP.DUR contract as ep1.js).
3. `python3 tools/episode/film.py tools/episode/epN.js /tmp/epN 24 2 all` (1080x1920; renders in chunks of about 150 frames).
4. Sound: an `epN_sound.py` like ep1_sound.py, synced to the epN.js beats.
5. Narration with ElevenLabs, then cut the Reel with `reel_ep.py` (copy and set its INTRO/PREV/MAIN/VOL/ENDS lists for the new episode; 4th argument = top-comment JSON {user,text,likes,fr,frame,frame2})
6. Send the Reel to the owner for approval. Post only after their OK, at 18:00 Europe/Ljubljana.
7. Add the episode row above and commit everything to this branch.
