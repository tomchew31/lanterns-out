# Lanterns Out

A one-on-one fighting game among working people in a Malaysian town: ten from the night market, five from other jobs. Each fighter has a string of ten lanterns; every blow puts some out. Put out all ten of your rival's to take the round, and win two rounds to take the match. Beat five rivals in a row and the market is yours for the night.

Everything here is original: the fighters, stages, moves, sounds and music are all made in code, with no picture or sound files.

## Play

Open `index.html` in a browser. There is nothing to install or build. It works by touch on a phone, either way up, and by keyboard on a computer.

## The fighters

| Fighter | Job | Trade | Down + Trade | Full chilli |
| --- | --- | --- | --- | --- |
| Bara | Satay griller | Ember fan | Skewer step | Full grill |
| Tarik | Tea puller | Long pour | Froth floor | One metre tea |
| Duri | Durian seller | Bad bounce | Husk up | Season's drop |
| Layang | Kite maker | Wau return | Updraft | Ribbon storm |
| Payung | Umbrella maker | Open up | Drift | Monsoon |
| Gasing | Top spinner | Let it spin | Reel in | Three at once |
| Ais | Shaved ice seller | Ice block | Cold front | Brain freeze |
| Rempah | Spice seller | Pinch of chilli | Vanish in turmeric | Whole pantry |
| Gendang | Drummer | Boom | Drumroll | Last song |
| Kilat | Neon sign maker | Short circuit | Flash bulb | Grand opening |
| Padam | Firefighter | Full pressure | Ladder up | Flash flood |
| Rawat | Nurse | Bandage roll | Patch up | Night shift |
| Jala | Fisherman | Cast the net | Crab loose | Big catch |
| Surat | Postman | Express letter | Parcel drop | Monday mailbag |
| Hantar | Food rider | Shortcut | Rush hour | Five stars |

## Keys

| | Player one | Player two |
| --- | --- | --- |
| Move, jump, crouch | W A S D | Arrow keys |
| Quick, heavy, trade | F G H | J K L |
| Guard | R | U |
| Signature (full chilli) | T | I |

When you play alone, both sets work and Space also guards. Esc or P pauses, M turns the sound off.

## Files

| File | What it holds |
| --- | --- |
| `js/engine.js` | The rules of a match, with no drawing or sound |
| `js/fighters.js`, `js/fighters-more.js`, `js/fighters-jobs.js` | Each fighter's build, moves and poses |
| `js/ai.js` | The rival |
| `js/rig.js`, `js/art.js`, `js/art-more.js`, `js/art-jobs.js` | Posing and drawing the fighters |
| `js/stages.js` | The four places they meet |
| `js/audio.js` | Sounds and music, worked out from sine waves and noise |
| `js/view.js` | Camera, sparks, lanterns and clock |
| `js/app.js` | Menus, touch, keys and the main loop |

`node tests/match.test.js` plays 4,050 matches without a screen, every fighter against every other, and checks that they all finish and that every move gets used.

## Fonts

Bungee and Barlow Condensed, both under the SIL Open Font License. The licences are in `fonts/`.
