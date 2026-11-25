---
name: ad-format-picker
description: "The user sends a brand's links (website, Instagram, TikTok, marketplace listing); the skill picks the AI ad format with reasons and a funnel, and writes detailed preview-frame prompts."
---

# Ad Format Picker

The job: from a client's links, pick the **video format** that will work for this particular client, and give preview-frame prompts so the choice is made by looking at pictures. Everything is made in AI: no studio, no filming. Reply in the language the user writes in, briefly. Prompts in English. **Do not generate images yourself and do not call MCP generators (Flow and others)** unless the flow-studio conductor runs in auto mode and the user approved the batch: only write prompts; the user generates.

## Step 1. Study the links

- Open the website and marketplace listings with WebFetch. WebFetch usually cannot open Instagram and TikTok: look at those in the browser. If the site does not load, say so and do not make things up.
- Find out:
  - **Product and price:** what they sell, average order value, impulse buy or long decision.
  - **Product type:** physical with "insides", sensory (food, cosmetics, clothing, textiles), digital, problem-solver or service, expensive status item.
  - **Audience and tone:** who it is for, how the brand speaks, colours, whether the brand has a face (the founder in stories).
  - **What already works for them:** 3–5 posts or reels with the most views and what they have in common (product close-up, a person in frame, humour, process).
  - **Available material:** good product photos (save the links: they become references in step 6), selfie videos of the owner, reviews, app screenshots.
  - **Occasion:** the nearest season or sales event in the client's country (Black Friday, Christmas, Valentine's Day, Mother's Day, local holidays), a promotion.
- **Competitors:** find 2–3 competitors and open their active ads in the Meta Ad Library (facebook.com/ads/library, the client's country) in the browser. An ad running for more than a month most likely pays off: a strong signal. Note the formats that repeat across competitors and the free niche nobody has taken.

## Step 2. Diagnosis (4 axes)

1. **Goal:** reach and image, or sales now. For a small shop before a season it is almost always sales.
2. **Product type** (see step 1).
3. **Barrier:** they scroll past (cold) / boring and complicated / they do not trust it.
4. **Client material:** only product photos / there is real video of the owner or customers / there is an interface.

Back every point with a fact from the links ("their reels with fabric texture get the most views"). If there is no fact, say so: "assumption".

## Step 3. Catalogue of formats for AI production

The "AI" column means: **100%**: can be made entirely in AI; **+material**: AI plus the client's real video; **no**: we do not take it.

| # | Format | AI | Best for | Risks |
|---|---|---|---|---|
| 1 | Offer video: product close-up + kinetic offer text | 100% | any shop in season, sales now | add text in the editor, do not generate it |
| 2 | ASMR / sensory, no words | 100% | food, cosmetics, textiles, clothing, candles | 10–20 s, sound and macro only |
| 3 | 3D / exploded view | 100% | tech, shoes, furniture, anything with "insides" | the product must match the real one |
| 4 | FOOH: giant product in a recognisable place in the client's city | 100% | reach, "looking big", Black Friday | realistic → label; the trend gets stale |
| 5 | Stylised PAS (3D cartoon, comic) | 100% | problem-solvers, services, courses | do not slide into childishness for premium |
| 6 | Split screen "before / after" | 100% | problem-solvers, practical products | "after" must not promise the unrealistic |
| 7 | Kinetic typography + screencast + AI voice | 100% (+screencast) | apps, services, complex products | — |
| 8 | Surrealism / absurd | 100% | reach, young audience | cheap clicks, weak conversion |
| 9 | Cinematic storytelling (slice of life) | 100% (video-production-agent pipeline) | image, Christmas, emotional gifts | expensive in credits; realistic people → label; weak for sales |
| 10 | Founder-led: owner to camera | +material (client's selfie) | distrust, niche brands with a face | AI double or translation with lip sync only with written consent + label |
| 11 | Hook + real UGC | +material (a real customer or creator) | warm audience, distrust | an AI "review" is forbidden |
| 12 | "One actor plays everyone" sketch | no (only as a stylised cartoon) | — | AI cannot hold comedic timing |

## Step 4. Selection rules

- **Sales + sensory product** → 2 or 1. **Sales + "insides"** → 3 + 1 to close. **Sales + problem/service** → 5 or 6. **Digital product** → 7.
- **Image/reach** → 4 or 8; for Christmas and gifts → 9.
- **Barrier "they scroll past"** → the strongest visual hook in the first 2 s (4, 3, 8, 2).
- **Barrier "boring and complicated"** → 3, 7, 5.
- **Barrier "they do not trust it"** → a real person is needed: 10 or 11, and only if the client has the material. If not, say honestly that AI will not build trust and suggest the client films a 30-second selfie on a phone.
- **Competitors' formats:** if everyone runs the same thing, take the working format but with a different hook, or take the free niche.
- **Already works for the client** (step 1) → strengthen it, do not break it.
- AI's strength: no dialogue, macro, impossible shots. Its weakness: lines, comedy, "real" people. If it can be told without words, tell it without words.

## Step 5. Output

```
Client: <brand> — <what they sell, order value, audience in 1 line>
Diagnosis: goal / type / barrier / material — each with a fact from the links
Competitors: what they run, what is free

✅ Main format: <name>
Why: 3 points, each tied to a fact
Hook in the first 2 s: <a concrete picture>
Length and format: <s>, 9:16 (+1:1 for feed if needed)

🔁 Backup format: <name> — when to take it

Funnel:
• Cold: <format + hook>
• Warm / retargeting: <format + offer>

⚠️ Risks and limits: labelling, what is not allowed, what material is needed from the client
```

Step 6 follows straight after the output.

## Step 6. Preview prompts (the user generates)

- For the **main and backup** format: 3 frames each: **Hook (0–2 s)**, **Product**, **Ending / offer**.
- For each format first define one **STYLE BLOCK** (lens and camera, film/grain, palette with the brand colours, overall mood) and paste it verbatim into all 3 frames so they look like one video.
- Say which **real product photo** from the client's site to attach as a reference (a link to the specific photo).
- Each prompt in English, detailed, strictly in the template blocks: shot, what happens, product, setting, light, atmosphere, style, composition. Above it 1–2 lines in the reply language: what is in the frame and why this frame.
- Each prompt in its own code block, for easy copying.
- Do not generate text, logos or prices in the frame: they are added in the editor. Leave empty space for a banner in the final frame.

Template:

```
Format: <name> — Frame <1/2/3>: <Hook / Product / Ending>
In the frame: <in the reply language, 1–2 lines>
Reference: attach photo <which, link>

Shot: <shot size and angle — e.g. extreme macro close-up, low angle, centered composition>.
Subject & action: <what exactly happens in the frame, frozen at the most dynamic moment>.
Product: use the attached product photo as exact reference — same shape, colors, materials, label and proportions; the product must look exactly like the real one.
Setting: <location, surfaces, props, background, seasonal details>.
Light: <key light direction and quality, color temperature, rim/back light, practical lights, shadows>.
Atmosphere: <mood, weather, steam/dust/particles, depth, time of day>.
Style: <STYLE BLOCK verbatim>.
Composition: vertical 9:16<; empty space at top for text overlay — only for the final frame>.
No text, no letters, no logos, no watermarks, no extra products.
```

Then **stop**: the user generates the frames and sends them.

- From the frames, say briefly what worked and what broke (product shape, extra objects, text that appeared) and give a spot fix to the prompt. One round of fixes, then move on.
- When the user has chosen a format from the pictures, hand the format and the approved STYLE BLOCK to video-production-agent, where the 5 ideas are written inside the chosen format.

## Required red lines

- **AI labelling.** In the EU, Article 50 of the AI Act applies from 2 August 2026: realistic AI content (people, real places, deepfakes) must be labelled. TikTok and Meta also require a label on AI ads and add it automatically. Outside the EU, check local rules. Always state in the output whether this video needs a label.
- **No fake reviews, fake UGC, fake "behind the scenes" or fake founder.** Fake reviews are a prohibited practice in the EU (and under many other consumer laws).
- **The product in the video matches the real one:** colour, shape, size, contents. Generate from a photo of the real product.
- **Medicine and dentistry:** in some countries (for example Poland) doctors may not advertise themselves. Do not suggest a "doctor to camera" format; only an informational tone on behalf of the clinic.
- **The voice and face of a real person** (double, voice clone) only with their written consent.
