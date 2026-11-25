---
name: realism-pass
description: "Anti-plastic pass for AI image and video prompts (Nano Banana, Veo/Omni, Google Flow): real faces and skin, natural weighty motion, believable physics. Apply to every prompt with people or objects."
---

# Realism Pass: kill the "plastic" in AI videos

A pass over every prompt before it goes to the user. Works together with video-production-agent: apply at the checkpoints with photos, characters, storyboard and clips. Reply in the language the user writes in; prompts are always in English.

The main idea: by default models "beautify". Skin loses its pores, faces become symmetrical, clothes look brand new, motion becomes smooth and weightless. Adjectives like "realistic" do not fix this. Specifics do: physical facts, the exact location of every imperfection, weight and the consequences of actions.

## 0. What to apply when

- **Live action / photorealism:** all sections.
- **Stylised (3D cartoon, 2D, claymation):** section 1 (skin) and part of 2 are not needed: clean form is the style there. But motion (section 3), physics (section 4) and the animation rules (section 6) are required.
- **The most important place is reference faces and storyboard frames.** Video is animated from the frame: a plastic face in a reference infects every clip. Redoing a free image is cheaper than redoing a paid clip.

## 1. Faces and casting (images, reference faces)

Check every axis. If an ordinary person is needed, the departure from the "ideal" has to be written out explicitly and measurably.

| Axis | Where the model pulls | What to write instead |
|---|---|---|
| Face | symmetry, V-jaw, doll proportions | a concrete asymmetry: "left eyebrow sits slightly higher, nose bridge slightly crooked" |
| Eyes | big, round, wide open | shape and lid: "slightly hooded eyelids, faint crow's feet when she smiles" |
| Skin | poreless, glowing, even tone | pores, peach fuzz, redness, each with a location (see section 2) |
| Hair | voluminous, glossy, every strand in place | "slightly flat at the crown, a few flyaways, ends clumped" |
| Body and pose | model figure, chin up | ordinary figure, everyday pose: "weight on one hip, shoulders slightly rounded" |
| Clothes | new, tight | worn: "creases at the elbows, slightly pilled wool, collar a bit askew" |
| Casting | influencer / idol | "an ordinary person you would pass on the street" + age, type, details |
| Background | saturated, sterile | lived-in: "few everyday objects, slightly cluttered shelf, muted colors" |
| Extras | adds earrings, signs, text | forbid explicitly in the closing sentence |

If the character is meant to be glamorous, describe them honestly, but still apply section 2 (medium, light, imperfections).

## 2. Texture and "medium" (images)

1. **A medium instead of adjectives.** Not "photorealistic" but a fact about the frame:
   - `a still frame from footage shot on a cinema camera, 35mm lens, no retouching`: for storyboards;
   - `35mm colour negative film scan, visible fine grain, soft halation around highlights`: warm lifestyle;
   - `natural light, mirrorless camera, no flash, unretouched skin, fine sensor noise`: clean realism.
2. **At least 3 imperfections, each with a location.** Without a location the model ignores them or sprays them all over the frame:
   - skin: `visible pores across the nose and cheeks, slight redness at the nostrils, a small mole below the left jaw, fine peach fuzz on the cheek catching the light`;
   - hair: `two flyaways above the crown`;
   - fabric: `creases at the elbow, a loose thread at the cuff`;
   - surroundings: `scuffed table edge, a faint water ring on the wood`;
   - optics: `slight motion blur on the near hand, one soft highlight on the forehead`.
3. **Directional light, not flat.** Side or back light draws pores and volume; flat frontal light makes skin plastic. Write the source, direction and reason: `soft window light from frame-left, gentle falloff into shadow on the right cheek`. Instead of "harsh sunlight": `sunny day, slightly backlit`.
4. **Banned "boosters"**: they push towards CGI gloss: `4K, 8K, ultra-detailed, hyper-detailed, hyperrealistic, ultra-realistic, photorealistic render, masterpiece, best quality, flawless, perfect, stunning, sharp focus, crisp, intricate detail`. Never put them in a prompt.
5. **Sharpness and grading:** `no added sharpening, natural grading, moderate saturation, low contrast` (unless the style asks otherwise).
6. **Closing constraint sentence** (Nano Banana has no negative field: one short sentence at the end): `Keep the skin unretouched with real texture; no airbrushing, no waxy or glossy highlights, no glowing skin, no HDR or bloom, no doll-like symmetry, no added jewelry, no text.`

## 3. Human motion (clips)

1. **Emotion = body, 2–4 cues.** The model does not draw feelings, it draws bodies. Not "she is happy" but `the corners of her mouth lift slowly, she exhales through her nose, her shoulders drop`. Fewer than 2: the model guesses; more than 4: overacting.
2. **Weight and inertia.** Describe weight transfer and effort: `shifts her weight onto the left foot before stepping`, `leans back slightly to balance the heavy box`, `the chair creaks as he sits down heavily`.
3. **Imperfect timing.** Real people hesitate and correct: `pauses for half a beat before answering`, `adjusts her grip once`, `blinks naturally`, `visible breathing in the chest`.
4. **One action, counted, medium speed.** `takes one slow sip`, not "drinks coffee". Fast moves (running, dancing, stunts) stretch limbs: slow them down or split them into clips.
5. **Name the speed:** `real-time speed, no slow motion`; otherwise models often drift into "dreamy" slow motion.
6. **Keep hands in medium shots**; an extreme close-up of hands is a source of extra fingers. In the prompt: `anatomically correct hands, clean finger separation, fingers relaxed`.
7. **Restraint through a concrete ban.** The model may still turn "holds back tears" into sobbing and an ear-to-ear smile. Write: `tears stay in her eyes and never fall, no crying, no big smile`.
8. **The camera as a physical object:** one move; handheld: `subtle handheld micro-shake consistent with an operator breathing`; tripod: `locked-off tripod, stable horizon`. No random drift or zoom.

## 4. Object physics (clips)

1. **Write the consequence, not only the action.** Not "opens the jar" but `twists the lid, it resists for a moment, then unscrews with a soft pop`. Not "pours tea" but `tea streams into the cup, a few drops splash onto the saucer, steam rises and curls`.
2. **Material first: what it is, how heavy, how it reacts.** `heavy wool coat swings with a slight delay after she turns`, `thick honey drips slowly and folds onto itself`, `the linen napkin wrinkles where the hand presses it`.
3. **Contact and resistance:** what touches what and what happens at the moment of contact: `the cushion compresses under her elbow`, `the mug clinks against the table and settles`.
4. **Consistency:** `the product keeps the same size, shape and label throughout, no morphing; shadows and reflections stay consistent with the light source`.
5. **A chain of causes is also a check:** when every move causes the next, a broken generation is obvious in the stills.
6. **In every shot, one "pressure from the environment":** steam, dust in a beam, breath in the cold, a curtain in a draught, drops on glass. The environment must not be sterile and still.

## 5. Ready blocks to paste (adapt to the scene, do not copy blindly)

**REALISM (image with a person):**
```
A still frame from footage shot on a cinema camera with a 50mm lens, natural motivated light from <source, direction>, no retouching.
<Person>: an ordinary <age> <type>, <2–3 specific asymmetries or features>; visible pores on the nose and cheeks, <one located skin detail>, <one hair detail>, <one fabric wear detail>.
Fine film grain, no added sharpening, natural grading, moderate saturation.
Keep the skin unretouched with real texture; no airbrushing, no waxy highlights, no doll-like symmetry, no text.
```

**MOTION (clip with a person):**
```
Real-time speed, no slow motion. <Character> <one counted action>, with natural weight transfer and small imperfect corrections: <one hesitation or grip adjustment>. Emotion through the body: <2–4 cues: breath / eyes / mouth / shoulders / hands>. Blinks naturally, visible breathing. Anatomically correct hands, fingers relaxed.
```

**PHYSICS (clip with an object):**
```
<Material, weight> <object> <action>, and <visible consequence: resistance / splash / crease / settle>. It keeps the same size, shape and label throughout, no morphing; shadows and reflections stay consistent with <light source>. Environment: <one ambient motion: steam / dust in the light beam / curtain moving>.
```

## 6. Animation needs physics too

- **Claymation / stop-motion:** `stop-motion animated at 12 frames per second with slight frame-to-frame jitter, visible fingerprints and tool marks in the clay, real miniature set lit by small practical lamps, shallow depth of field like a macro lens`. Do not write "smooth": the jitter and hand marks are what make it alive.
- **3D cartoon:** animation principles: `anticipation before each move, squash and stretch on impacts, follow-through on ears/hair/cloth, clear silhouette poses`. Accented timing, not even "floating".
- **2D:** `limited animation on twos, hand-drawn line boil, painted backgrounds with visible brush texture`.
- Everywhere: material physics and contact from section 4, in the style of the animation itself.

## 7. Self-check before handing over a prompt

- [ ] Not a single booster word (4K, hyperrealistic, flawless…), not a single named emotion without the body.
- [ ] The medium (camera/film/lens) is named as a fact, not as a style.
- [ ] Light has a source and a direction.
- [ ] A person has ≥ 3 located imperfections and ordinary casting.
- [ ] A clip has: speed, one counted action, weight transfer, 2–4 body cues, one camera move.
- [ ] An object has: material, weight, the consequence of the action, constant shape.
- [ ] No contradictions ("grain" and "no noise", "calm" and "explosive").
- [ ] A clip prompt is 50–200 words: longer raises the risk of contradictions.

## 8. If the result is still "plastic"

- Do not regenerate the same prompt: the same "perfect" result comes back. Change **one variable at a time**: light (more from the side), distance (a bit further from the face), medium (film instead of digital), detail of the imperfections.
- Plastic face in a clip → first look at the reference and the storyboard frame: if the plastic is there, fix the image, not the clip.
- "Floating" motion → cut the action down to one, add weight, contact and `real-time speed`.
- Deformation in fast motion → slow it down or split it into two clips.
- Record in `passport.md` what exactly worked for this project ("Lessons" line), so the same mistake is not repeated.

---

Attribution: sections 1–4 and 7–8 are partly based on the materials of Serge Shima, github.com/smixs/visual-skills (CC BY 4.0). Translated, adapted and extended by Mikita Valadzko for claude-flow-mcp.
