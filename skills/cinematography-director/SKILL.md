---
name: cinematography-director
description: "Cinematography for AI promo videos and images: shot choice, camera moves, light, film or digital look, lenses, colour grade. Use when building a STYLE BLOCK, a shot list, frame prompts and clip prompts."
---

# Cinematography Director: camera operator and colourist

Works together with video-production-agent and realism-pass. Use it at:
- **checkpoint 1**: 7 diverse photos, different looks from sections 4–6;
- **checkpoint 2**: the STYLE BLOCK is built from the template in section 7;
- **checkpoints 5, 7, 8**: shot size, angle, camera move and light of every shot from sections 1–3 and 8.

Reply in the language the user writes in; prompt wording is always in English.

## Golden rules

1. **"Cinematic" is not a direction.** A direction is `50mm, slow push-in, warm window key from frame-left`. Banned empty words: cinematic look, beautiful lighting, dynamic camera, epic, stunning.
2. **One dominant move per clip** (+ at most one subtle one: slight handheld float or a focus pull). A move's name is not a direction: always say **what moves + from where + to where + how fast**: `slow dolly-in from a medium shot to a close-up on her hands, over the whole clip`.
3. **Put the camera at the start of the prompt**: models listen hardest to the first 30–40% of the text. If the model ignores the camera, move the camera line to the very top.
4. **Always name the lens:** 24mm: wide, immersive; 35mm: documentary, natural; 50mm: the human eye, intimate; 85mm: portrait, compressed background; 100mm macro: texture; probe macro: the camera "inside" the product.
5. **Light = source + direction + quality + colour.** Light must be motivated (window, lamp, sign, candle), not "from somewhere". Repeat the same source word for word in every clip of one scene.
6. **One look for the whole video:** one camera/film stock, one lens family, one grade. Jumping colour breaks the edit.
7. **Rhythm of shot sizes.** A video must not be all identical medium shots: alternate wide → medium → close-up → detail/macro, change camera height.
8. **Every video has one "signature shot"** (section 3): the one people will remember it by. Name it explicitly in the shot list.
9. **Handheld "breathes":** `Handheld, with an extremely subtle breath-like camera float throughout`. Not for product macro (needs stability) and not for stop-motion (tripod and stepped motion).
10. **Do not name films, directors or studios**: describe the technique in words ("dead-center symmetrical composition, pastel palette", not a director's name). Names of cameras, lenses and film stocks are fine: they are tools.
11. **Do not forget sound:** `No score. Production audio only:` + 2–3 concrete sounds of the scene. Music goes in during the edit.

## 1. Shot size and angle

- **Shot size:** extreme wide / wide / medium wide / medium / medium close-up / close-up / extreme close-up / macro insert.
- **Angle:** eye level (neutral) / low angle (power, heroic product) / high angle (vulnerability, overview) / top-down (flat lay, food, assembly) / dutch angle (unease, humour) / over-the-shoulder / POV / profile / 3/4.
- **Composition:** rule of thirds with lead room in the direction of the gaze; strict symmetry (order, ritual, premium); frame within a frame (door, window, arch); diagonal (dynamics); blurred foreground (string lights, leaves); foreground wipe for a reveal.
- **9:16:** vertical loves height: tilts, crane-downs, people full length, vertical lines. An anamorphic "wide" look only through texture (oval bokeh, horizontal flares), not through the frame format.

## 2. Camera move library (wording → effect)

| Move | Wording | Effect / when |
|---|---|---|
| Slow push-in | `slow dolly-in from <A> to <B>` | attention, emotion, "look here" |
| Pull-back reveal | `slow pull-back from a macro detail to reveal the full <scene>` | surprise, context, ending |
| Lateral slider | `smooth lateral slider move left-to-right along <surface>` | premium product shots, parallax |
| Orbit | `slow 90° orbit around <product> at table height` | product volume (not a "360° spin": that looks cheap) |
| Probe macro | `probe macro lens gliding low across <surface> toward <detail>` | "the product's world", tactility |
| Rack focus | `rack focus from foreground <object> to <subject> behind` | links two things in one frame |
| Top-down descent | `top-down crane descending slowly onto <flat lay>` | food, sets, gift wrapping |
| Tilt reveal | `slow tilt up from <feet/base> to <face/top>` | hero or product entrance, clothing |
| Tracking | `steady tracking shot behind <subject>, matching walking pace` | presence, lifestyle |
| Handheld follow | `handheld following half a step behind, subtle breath-like float` | liveliness, documentary feel |
| Static with action | `locked-off tripod, the action happens inside the frame` | ASMR, comedy, symmetry |
| Whip pan | `fast whip pan to the right, motion-blurred, landing on <B>` | transition between clips, energy |
| Snap zoom | `sudden snap zoom into <detail>` | comic accent, "what?!" |
| Dolly zoom | `dolly-zoom: camera pulls back while zooming in, background stretches` | shock, realisation, absurdity |
| FPV fly-through | `FPV drone, single continuous shot, always flying forward: <point 1> → <2> → <final>` | flight through a shop or city to the product |
| Speed ramp | `speed ramp: real-time, then slows to slow motion at <moment>, then real-time` | accent on a splash, hit, fall |
| Foreground wipe | `a foreground element slides across the frame, revealing <subject>` | reveal, seamless cut |
| Match cut | `match cut on shape/color/motion: <A> becomes <B>` | transformations, "magic" (two clips + edit) |
| Tilt-shift | `tilt-shift, thin band of focus, top and bottom blurred` | toy world, diorama |
| Hero POV | `first-person POV, frame sways with gait and breath` | involvement, "this is you" |

## 3. Signature shots for product ads

- **Through the product:** the camera looks through a bottle's glass / water / fabric at the hero.
- **Product POV:** from inside the box as it opens, from the bottom of the mug.
- **Macro → wide:** the texture of a thread turns out to be a sweater on a person in a snowy city.
- **Self-assembling flat lay:** from above, items slide into frame one by one (stop-motion rhythm).
- **Reflection:** the hero in a shop window / puddle / black screen, product in focus.
- **Blurred lights in the foreground:** string lights out of focus, ideal for winter holidays.
- **Backlit silhouette:** product or hero against the sun/window, glowing outline.
- **Play with scale:** tiny people on a giant product (tilt-shift) or a giant product in the city (FOOH).
- **One frame, two times of day:** the same composition by day and by night, joined by a match cut.

## 4. Light: ready setups

| Setup | Wording | For |
|---|---|---|
| Raking window | `low raking window light from frame-left, dust motes in the beam, soft falloff` | texture, coziness, handmade |
| Hard key + soft fill | `one hard key from the left, soft bounce fill from the right, controlled falloff into shadow` | premium product shots |
| Backlight for glass and liquids | `strong backlight through the <glass/liquid>, glowing edges, translucent color` | drinks, cosmetics, candles |
| Golden hour | `low golden-hour sun, slightly backlit, warm rim on hair, long soft shadows` | lifestyle, emotion |
| Winter cozy | `warm tungsten practical lamps and string lights inside, cool blue dusk outside the window` | winter holidays |
| Rembrandt | `45° key, small triangle of light on the shadow-side cheek` | dignified portrait |
| Butterfly | `high frontal key, small butterfly shadow under the nose` | beauty, fashion |
| Night / neon | `cool moonlight vs warm neon spill, wet reflective ground, one practical source on the face` | city, youth brands |
| Haze and rays | `light volumetric haze, god-rays cutting through, subject moving within it` | depth, magic |
| Candle | `a single candle flame as the only light, everything else falls to shadow` | intimacy, candles, wine |

## 5. Look: digital or film

**Digital cameras:**
- `ARRI Alexa 35`: natural skin, soft highlight roll-off, "cinema" without film. The default all-rounder.
- `Sony Venice`: clean, rich colour, good at night.
- `RED V-Raptor`: sharp, detailed, "commercial" high-tech.
- `shot on a phone, wide 24mm-equivalent`: the native look for FOOH and social media (not for fake UGC).

**Lenses (character):**
- `Cooke S4`: warm, soft, kind to faces;
- `Zeiss Master Prime`: clean, sharp, neutral;
- `Canon K-35 vintage`: old-school softness, warm flares;
- `anamorphic lens`: oval bokeh, horizontal flares;
- `Laowa 24mm probe macro`: product shots "from inside";
- `vintage Helios 44`: swirly bokeh, dreaminess.

**Film stocks (what they give):**
- `Kodak Vision3 500T`: night and warm interior light, cinema grain;
- `Kodak Vision3 250D / 50D`: daylight, fine grain, clean colour;
- `Kodak Portra 400`: warm natural skin, soft pastels: lifestyle, fashion, home;
- `Kodak Ektachrome`: juicy blues and reds, crispness: retro ads;
- `Fujifilm Pro 400H`: cool green-blue midtones, airiness;
- `CineStill 800T`: red halation around lights, night neon;
- `Super 16mm`: visible grain, indie nostalgia;
- `Super 8 home movie`: coarse grain, light leaks, warm family memories;
- `Ilford HP5 black-and-white`: contrasty B&W, classic.

State it as a fact: `shot on Kodak Portra 400, 35mm film scan, fine grain, soft halation on highlights`, not "film look style".

## 6. Colour grades

- **Natural commercial**: `natural grade, true-to-life colors, moderate contrast` (safe for products: the product colour is not distorted).
- **Warm nostalgic**: `warm amber grade, lifted soft blacks, gentle film grain`.
- **Teal & orange**: `restrained teal shadows, warm skin tones` (only restrained).
- **Pastel airy**: `soft pastel grade, high-key, low contrast, creamy highlights` (beauty, pastry, kids).
- **Nordic minimal**: `cool neutral grade, desaturated, clean whites, calm`.
- **Moody low-key**: `low-key, deep shadows with preserved detail, one warm accent color`.
- **Bleach bypass**: `desaturated, high contrast, silvery highlights` (bold brands, sport).
- **Matte faded retro**: `matte finish, lifted blacks, slightly faded colors`.
- **Brand accent**: in any grade add 1–2 brand hex colours: `accent color #C8102E appears in props and wardrobe`.

## 7. STYLE BLOCK template (checkpoint 2)

```
Look: shot on <camera or film stock> with <lens family>, <grain/texture: fine film grain / clean sensor>.
Light signature: <motivated main source + direction + quality + color temperature>.
Grade: <grade from section 6>, brand accents <hex>.
Composition habit: <e.g. generous negative space, rule of thirds / centered symmetry>.
Camera language: <e.g. slow deliberate moves, mostly slider and push-ins / handheld breath-float>.
Mood: <2–3 words, concrete>.
```
Example (cozy handmade for Christmas): `Look: shot on Kodak Portra 400 with vintage Canon K-35 lenses, fine film grain, soft halation on highlights. Light signature: warm tungsten practicals and string lights inside, cool blue dusk through the window. Grade: warm nostalgic, lifted soft blacks, accents #8B1E2D and #F2E6D0. Composition habit: off-center subjects, foreground bokeh of lights. Camera language: slow push-ins and gentle handheld breath-float. Mood: quiet, cozy, handmade.`

## 8. Camera by ad format

| Format | Camera and move | Light and look |
|---|---|---|
| Offer / hero product | probe macro, lateral slider, 90° orbit; stable, no "breathing" | hard key + soft fill; Alexa + probe; natural grade. Not "product in white void", not a 360° spin |
| ASMR | tripod, 100mm macro, very shallow depth of field, slow focus pull | raking light for texture; detailed foley in Sound; real time |
| Cinematic story | 35–50mm, handheld with breath, push-ins on emotion | motivated light (window, lamps), Portra or Vision3, Cooke/K-35 |
| FOOH | "a passer-by's phone": wide 24mm, slight handheld shake, slow pan or tilt | daylight city light, natural grade; real shadows and reflections of the giant product |
| Claymation | tripod or a simple slider, macro over the diorama, stepped 12 fps; no breathing | small practical lamps, warm grade, `no motion blur, no smooth CG` |
| 3D mascot | virtual camera with clean moves: push-in, orbit, crane | soft global illumination + rim outline, brand palette |
| Retro 2D / painterly | pan across a painted background, multiplane parallax | flat stylised light, paper/brush texture |
| Product micro-series | soap-opera grammar: shot/reverse shot, dramatic snap zoom on the "reaction" | saturated TV lighting, cheerful grade |

## 9. Camera line in a clip prompt (put it first)

```
<Lens>mm, <shot size>, <angle>. Camera: <move> from <start framing> to <end framing>, <speed>, <stability: locked-off / slider-smooth / handheld breath-float>. Light: <from the STYLE BLOCK, verbatim>.
```

## 10. Self-check

- [ ] Every shot has: lens, shot size, angle, one move with a start and an end.
- [ ] Light is motivated and the same in every clip of a scene.
- [ ] One look (camera/film + lenses + grade) for the whole video.
- [ ] Shot sizes alternate; there is a named signature shot.
- [ ] No empty words (cinematic, epic, beautiful lighting) and no director or studio names.
- [ ] The product colour is not distorted by the grade.

---

Attribution: the camera move and lighting library is partly adapted from jnMetaCode/ai-shortfilm-prompts (MIT, © 2026 jnMetaCode); camera rules and vocabulary from the materials of Serge Shima, github.com/smixs/visual-skills (CC BY 4.0). Translated, reworked and extended by Mikita Valadzko for claude-flow-mcp.
