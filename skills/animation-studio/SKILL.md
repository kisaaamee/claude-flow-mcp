---
name: animation-studio
description: "Animation for AI promo videos: cartoon series styles (3D, 2D, anime, claymation, paper, folk), a series with recurring characters, and an illustrated story with voice-over. Use when the video is animated."
---

# Animation Studio: cartoons for brands

Works inside video-production-agent (checkpoints 2–8), together with cinematography-director (camera, light) and realism-pass (the sections on motion, physics and animation). Claude writes only ideas and prompts; the user generates (Google Flow: Nano Banana for images, Omni for video), unless the flow-studio conductor runs in auto mode. Reply in the language the user writes in; prompts are always in English.

Three modes:
- **A. A single animated video**: pick a style (section 1), then the usual checkpoints.
- **B. A cartoon series / brand mascot**: series bible (section 2), then episodes.
- **C. An illustrated story with voice-over** (the viral "legend in 60 seconds" format): the pipeline in section 6.

## Main animation rules

1. **The style is fixed once and repeated word for word** in every prompt (STYLE BLOCK). Animation styles drift more than realism does.
2. **Model sheet first, then frames, then clips.** A clip always starts from an approved start frame (Flow's "Frames" mode).
3. **Every reference has one role:** `Image 1: only the character's face, proportions and outfit. Image 2: only the art style and palette.` A reference doing two jobs does neither.
4. **No names of studios, films, series, artists or characters**: only a description of the technique. Do not copy 1:1 the style of a specific living artist or someone else's frames for commercial work: build your own style from traditions and the public domain (section 6, step 1).
5. **Less motion, more style.** In 2D and illustration the style holds better with limited animation: hair, cloth, fire, particles, eyes move; the camera drifts slowly. Big complex actions are a source of deformations.
6. **Write out the fingers:** `exactly five fingers on each hand` (or four if that is the style, but then the same everywhere).
7. **Text, logos, packaging with lettering**: only in the edit. The product in the cartoon must recognisably match the real one (shape, colour): attach a product photo with the role `only the product's shape and colors, redrawn in the style`.
8. **Lines in animation**: one per clip, or better a voice-over in the edit. A hand on the face, a glance, a gesture carry emotion without an open mouth (the model often turns an open mouth into a voice).

## 1. Menu of cartoon styles (STYLE BLOCK starters)

Complete the starter with the brand palette (hex) and mood. Offer the client 2–3 that fit, not the whole list.

| # | Style | STYLE BLOCK starter | Best for |
|---|---|---|---|
| 1 | Stylised 3D, "feature film" | `stylized 3D animated feature look, soft global illumination, gentle subsurface skin shading, slightly exaggerated proportions, big expressive eyes, rich but soft colors, warm family mood` | mascots, family brands, toys, food |
| 2 | 3D cel-shaded | `3D characters rendered with flat cel shading and clean ink outlines, two-tone shadows, painted backgrounds, crisp graphic look` | youth brands, gaming, sport |
| 3 | Modern flat 2D (series) | `modern flat 2D cartoon, simple geometric character shapes, bold clean outlines, limited flat palette, minimal background props, snappy poses, limited animation on twos` | mascot series, services, humour |
| 4 | 90s cartoons (Saturday morning) | `1990s TV cartoon look, thick black outlines, saturated primary colors, hand-painted cel animation, slight film grain and color bleed, exaggerated squash and stretch` | nostalgia, sweets, toys |
| 5 | 1930s rubber hose | `1930s rubber-hose cartoon, black-and-white or muted two-strip color, bouncy noodle limbs, pie-cut eyes, white gloves, film scratches and flicker` | coffee, craft, vintage brands |
| 6 | Adult animated comedy | `adult animated sitcom look, simple flat characters with deadpan expressions, plain everyday sets, limited animation, comedic timing through holds and small eye movements` | ironic brands, sketches |
| 7 | TV anime | `Japanese TV anime look, cel-shaded characters, clean thin linework, detailed painted backgrounds, dramatic rim light, speed lines on fast actions` | youth, tech, energy drinks |
| 8 | Painterly "festival" anime | `hand-painted 2D anime-inspired film look, watercolor and gouache backgrounds, soft natural light, gentle wind in grass and hair, quiet everyday moments` | coziness, tea, home, nature |
| 9 | Watercolour storybook | `children's storybook illustration come to life, soft watercolor washes on textured paper, warm pencil outlines, flat faces without shading, painterly layered backgrounds` | kids' products, gifts, bakeries |
| 10 | Hand-drawn pencil | `hand-drawn 2D animation, slightly thick free pencil line with gentle line boil, flat colors, few lines per shape, animated on twos` | handmade, maker brands |
| 11 | Paper cut-out / collage | `paper cut-out animation, layered cardstock with visible paper fibers and soft drop shadows, halftone print textures, stepped motion` | explainers, info, stationery |
| 12 | Puppet fairy tale / gothic | `stop-motion puppet film look, slender handmade puppets with glass-bead eyes and fabric costumes, miniature sets, moody moonlit palette, slightly stepped motion` | candles, scents, Halloween, winter magic |
| 13 | Claymation / felt | `handmade claymation (or needle-felted wool), visible fingerprints and fibers, 12 fps stepped motion, miniature practical lighting, no motion blur, no smooth CG` | seasonal promos, food, kids |
| 14 | Shadow theatre / silhouette | `silhouette animation, black cut-paper figures with intricate edges against glowing colored gradient backgrounds, hinged-joint puppet movement` | fairy tales, legends, premium |
| 15 | Pixel art | `16-bit pixel art animation, limited palette, crisp pixel edges, side-scrolling game framing, chiptune-era feel` | gaming, IT, geeks |
| 16 | Illustrated legend (mode C) | `flat 2D illustrated animation, bold graphic silhouettes, limited rich palette, decorative ornamental patterns, subtle paper grain, graceful elongated figures, limited animation with drifting camera` | brand stories, holidays, premium |
| 17 | Local folk art | describe the client country's folk tradition in words, e.g. Polish paper-cuts: `animation inspired by Polish folk paper-cuts (wycinanki) and Zalipie painted flowers: symmetrical layered paper shapes, bright folk palette of red, green, cobalt and yellow on white or black, stepped paper motion` | local brands, national holidays, food |

## 2. Series bible (mode B)

File `<workspace>/<brand-slug>/series-bible.md`. Write it and get it approved before any episode (**stop**).

```
Series title and logline (one sentence)
STYLE BLOCK (verbatim) + hex palette
Characters (for each):
  name, role, character in 3 words, what they want
  shape (what figure they are built from), height in "heads", colours, outfit, silhouette detail
  number of fingers, eyes/pupils, signature pose and gesture
  voice (gender, age, timbre, language), catchphrase
  model sheet file: 04_characters/REF_<Name>.png
World and locations: 2–4 recurring locations + files LOC_<name>.png
Recurring objects: the product (exactly how it is drawn), signature props
Episode formula (15–30 s): 2 s hook → situation → complication → the product solves it / twist → catchphrase or running gag
Episode list: 3–5 loglines (e.g. for the next sales occasions and holidays)
World rules: what is possible in this world and what never changes
```

**Model sheet** (one per character):
```
Character model sheet, 16:9, plain light background, <STYLE BLOCK verbatim>.
The same character shown as: front view, 3/4 view, side view, back view, all full body at the same scale; plus three facial expressions (happy, surprised, worried) as head close-ups.
Character: <shape language, height in heads, colors with hex, outfit, signature silhouette detail>; exactly <N> fingers on each hand.
Consistent proportions and colors across all views. No text, no labels.
```
**Location:** the same STYLE BLOCK + `empty establishing view of <location>, no characters, <light>`.

**Episodes:** each one goes through the usual checkpoints 5–8 (plan → frames → clips) with references from the bible. Repeat the character's full identity block in every frame and clip prompt: the model does not remember earlier generations.

## 3. Acting and motion in animation

Principles (write them into every shot with a character, in words):
- **Anticipation → action → follow-through:** `anticipation before each move, squash and stretch on impacts, follow-through on ears, hair and cloth`.
- **A living pause:** after an action they blink, breathe, hair settles. A dead freeze-frame is a mistake.
- **An everyday task in the hands:** the character is always doing something (mug, spoon, box) while thinking.
- **One physical mistake per scene:** a stumble, an object that is too heavy: it gives weight and a body.
- **Received weight:** when handed something heavy or hugged, the character steps back, bends.
- **The listener acts too:** the second character's reactions, each one different.
- **Amplitude by age:** a child reacts with the whole body, an adult with brows, head, mouth. Comedy is the contrast between a big and a small reaction.
- **Quiet climax:** after the peak, wide-open eyes and one slow blink beat a grimace.
- **Scale tells the story:** objects are bigger than a small hero; the product is the "hero" of the frame: more detail and colour, a moment of anticipation before it is used.
- **In 2D, effects are drawn:** water, steam, fire are closed shapes in 3–4 tones with an outline, never photoreal glass or liquid.
- **Nothing slides as a whole:** a big moving object deforms along the way rather than sliding like a cut-out picture.
- **Flat face, light in the world** (for 2D): no cel shadow on the face, a light blush; a character's colour never changes.

**Tempo by style:** 2D: `animated on twos, snappy key poses`; claymation/puppets/paper: `stepped stop-motion at 12 fps, no motion blur`; 3D: smooth, but with accents and follow-through, not "floating".

**Acting paragraph for a clip prompt** (adapt):
```
<Character> acts like a real person, not a performer: one small everyday task in the hands, anticipation before each move and follow-through after it; between actions they never freeze — they breathe, blink, their eyes reach the next target before the head turns, and hair and cloth settle a moment after they stop. Exactly five fingers on each hand.
```

## 4. Hooks for the first 2 seconds of a cartoon

- A sudden zoom onto the character's expression (`smash zoom onto the shocked face`).
- A stretchy "rubber" entrance of the character into frame.
- An object unexpectedly transforms (the product opens like a flower, a box takes a step).
- The character slowly turns to the camera and looks at the viewer.
- Gravity flips / the world turns upside down.
- Illustrated legend: the first voice-over line is a paradox hook ("He stole fire from the gods…"), the first frame is the most beautiful close-up (an eye, a flame).

## 5. Consistency in Flow (checklist)

- STYLE BLOCK verbatim in every prompt + a style reference frame.
- The model sheet attached to every frame with the character; identity block repeated.
- One location per clip; a new location needs a new start frame.
- Clip 4–8 s, one action, one camera move; in stylised work the camera should not go dead still: `gentle drift, never a frozen frame`.
- In a clip prompt: `keep the <style> look exactly, no switch to photorealism or glossy 3D` (for 2D): models love sliding into glossy 3D.
- For a long-lived mascot: better start from a human drawing (a sketch by the client or an artist), which is safer for copyright in the character; for a purely AI character, tell the client about this risk.

## 6. Mode C: illustrated story with voice-over

Format: 40–90 s, flat illustrated animation with recurring characters, a narrator off-screen, subtitles. Works virally for legends, myths, stories. For a brand: the legend of how the product/recipe/workshop came to be; a holiday fairy tale from the client's local tradition; a "myth" about the problem the product solves.

**Step 1: style.** Collect 5–10 style references. Sources are traditions and the public domain, not other authors' frames: ancient Greek black-figure painting, Art Nouveau and Art Deco posters, early-20th-century fairy-tale illustration, Japanese ukiyo-e prints, medieval tapestries, local folk paper-cuts. Describe the style in words (line, figure shapes, palette, texture, ornament) and make 2–3 test frames → approve STYLE BLOCK + STYLE.png. **Stop.**

**Step 2: voice-over text.** The first line is a paradox hook. Then short sentences, one event per sentence; the ending is emotional or a moral; the product/brand appears naturally in the plot or on the end card. Length: a slow narration runs about 2–2.5 words per second, so 60 s ≈ 120–150 words. Count in advance so the audio is not longer than the video. For text-to-speech, mark stress where the language needs it (e.g. a capital stressed vowel in Russian or Polish). **Stop.**

**Step 3: storyboard to the text.** One shot per sentence; variety is required: a high wide shot, medium, close-up, only the eyes, only a hand, only an object (fire, the product), a silhouette against the sky. 8–14 shots per 60 s.

**Step 4: key frames (Nano Banana).** Attach STYLE.png + the hero's model sheet:
```
Match the art style of the attached style reference exactly (Image 1: only the art style, palette and texture). Image 2: only the character's design and proportions.
<STYLE BLOCK verbatim>.
Scene: <what happens in this sentence of the story>. Shot: <shot size, angle>. Composition: <9:16 or 16:9>, space for subtitles at the bottom.
No text, no letters, no logos.
```
Quick option: one 3×4 storyboard image (`a storyboard sheet of 12 panels in this exact style telling: <text>`), pick the best panels and regenerate them large as separate frames. **Stop.**

**Step 5: video.**
- **Google Flow:** one clip per frame, 4–8 s, "Frames" mode. Limited animation: `Animate this exact illustration, keep the flat illustrated look exactly, no switch to 3D or photorealism. Limited animation: <what moves: hair, cloth, fire, particles, one slow movement of the hero>. Camera: <one slow drift/push-in/pan>. Voice: nobody speaks, all mouths closed. Sound: <ambience>. No music, no text.` + the 5 required items from video-production-agent.
- **If the user generates in a model with multi-shot reference** (for example a reference-to-video model outside Flow, 15–30 s at a time): one master prompt for the style; references with roles; `use Image 3 to Image 8 in order as keyframes, one per shot`; "exactly N shots with motivated cuts"; per shot: camera, action, what is in frame at the end; the acting paragraph; constraints (no speech, no text). Timecodes like `[0–3s]` are debatable: sometimes they help, sometimes they break the order of actions; if in doubt, run two short tests with and without. Check the service's prompt length limit.

**Step 6: voice and edit.** Voice-over (any TTS; a calm voice, slightly slower than normal; cloning a real person's voice only with their consent). In the editor: cuts on the voice-over sentences, large subtitles at the bottom, quiet music and ambience, a shared grain/paper layer. If the audio is longer, shorten the text or add a shot rather than speeding the voice up by more than 5–10%. AI label as the platform requires (stylised work without realistic people usually has softer requirements; check the current rules).

## 7. Application ideas for small-business clients

- **A mascot micro-series** (3 episodes of 15–20 s for the next sales occasions and holidays): one design, lots of content.
- **Living products**: a soap opera starring the shop's range.
- **A brand legend** in an illustrated style with voice-over in the client's language.
- **A holiday fairy tale in local folk style**: national colour competitors do not have.
- **A paper-collage explainer**: for services and complex products.

## 8. Self-check

- [ ] STYLE BLOCK verbatim, no studio/film/artist names.
- [ ] Every reference has one role; model sheet and identity block in place.
- [ ] The shot has anticipation/follow-through, a living pause, an everyday task; fingers counted.
- [ ] Animation tempo fits the style (twos / 12 fps / smooth with accents).
- [ ] Protection against sliding into photorealism / glossy 3D for 2D.
- [ ] Mode C: text length fits the running time, shots are varied.
- [ ] Text and logos only in the edit.

---

Attribution: acting rules and the master-prompt structure adapted from jonrusso/hand-drawn-2d-animation (documentation, CC BY 4.0); style starters from theakasharma/ai-video-ad-prompts (MIT); the mode C pipeline inspired by Kaisar Kurmangaliev's breakdown (YouTube, on making long AI animations with consistent characters). Translated, adapted and extended by Mikita Valadzko for claude-flow-mcp.
