---
name: social-image-pack
description: "From a local business's Instagram (user's screenshots) and website, pick 5 social media image formats and write Google Flow prompts, plus a styled photo pack and a first-contact message. Also finds prospects (5 categories × 5 businesses)."
---

# Social Image Pack

## Settings (edit for your setup)

```
studio_name:        your studio name used in outreach (e.g. Kinowo Studio)
outreach_language:  language of first-contact messages (e.g. Polish)
prospect_area:      default city/district for prospect search (e.g. Warsaw, Praga-Północ)
prospect_categories: bakeries/cafés, barbers/beauty, fitness, car detailing/services, florists
signature_style:    your studio's recognisable look, optional (e.g. "the real product in a paper world")
```

Reply in the language the user writes in, briefly. Prompts in English, each in its own code block.

**Always put prompts straight into the chat, in full, in code blocks, so the user can copy them.** The prompts/ folder is only an extra copy, never a replacement. "Saved to a file" instead of a prompt in the chat is a mistake. **Claude does not generate images and does not call generators through MCP** (unless the flow-studio conductor runs in auto mode and the user approved the batch): only analysis and prompts. The user generates in **Google Flow (Nano Banana; images cost no credits)**.

## Mode A. Find prospects (on request, e.g. "find 25")

- 5 categories × 5 businesses. Default categories: `prospect_categories`. Area: whatever the user names, otherwise `prospect_area`.
- Search with places_search; take only independent places with a good rating, **exclude chains** (several locations in the city = chain).
- For each, find at least one link: Instagram (via a Google search in the browser), otherwise Facebook, otherwise Google Maps. If two similar accounts turn up, mark "check".
- Output: a table per category: No. | place and address | link.

## Mode B. Image pack for one business

### What the user sends (Instagram without login shows only the profile description)

Per business 3–4 files, labelled with a number and name ("#7 Main Street"), in the chat or in the folder:
1. A screenshot of the profile header (avatar, bio, first rows of posts).
2. A screenshot of the grid below (2–3 more rows): the overall vibe.
3. A screenshot of the Reels tab with view counts: what works.
4. 1–2 photos of their product/work, **saved as an image**, not a screen capture: this is Image 1 for Flow.
Claude looks at the website itself (WebFetch). The profile description can also be read in the browser (the profile page's meta description). Claude never enters an Instagram password.

### Steps

1. **Analysis.** From the screenshots and website note:
   - header: what they sell, what they call themselves, tone (formal / friendly / humorous), address, hours;
   - grid: palette and vibe, what they show most (product close-up, people, interior, process);
   - brand colours: logo and recurring colours → hex;
   - what works: the reels with the most views and what they have in common;
   - product photo for the reference;
   - regularity: is the profile alive, when was the last post;
   - the nearest occasion (local holidays and sales events in the client's country).
   Output a short brief of 5–7 points. Anything not visible is marked "assumption".
2. **5 formats for their social media**, different in purpose, e.g.: product hero; lifestyle (the product or service in a customer's life); 9:16 story with room for text; ad banner (4:5 or 1:1) for an offer; seasonal/holiday; for services: "before/after" or process; `signature_style` if set. For each: 1 line "why and where to post it".
3. **Prompts for Google Flow (Nano Banana).** By default 1 prompt per format (5 per business); up to 5 per format only if the user asked or the client replied. Template:
   - `Image 1: only <what we take from the reference> — exact shape, colors, materials; keep it photoreal.`
   - Shot / Subject & action / Setting / Light / Style (the medium as a fact: camera, lens, film) / Brand colors (hex) / Composition (9:16 for story, 4:5 or 1:1 for feed and banner; empty space for text in story and banner).
   - At the end: `No text, no letters, no logos, no watermarks.` Text and logo are added later in an editor (Canva, CapCut).
   - Above the prompt, 1 line in the reply language: what is in the frame and which photo to attach in Flow.
   - Give spot fixes in Flow as one short command (a long edit with "keep this exact image" often returns the same frame).
3a. **7 striking photos in different styles: always, right after the 5 formats**, without waiting to be asked. The same product references, 7 maximally different styles from different groups (studio hero packshot; extreme/probe macro of texture; film editorial lifestyle; surrealism/levitation; tilt-shift miniature world; night shop window/neon on CineStill film; retro flat lay; FOOH with a giant product on their street), all 9:16, following cinematography-director and realism-pass. Load those skills before writing.

**Prompt format for the user (both the 5 formats and the 7 photos): one combined prompt for Flow Agent** in one code block: the list of references in attachment order (Reference A = 1st image…), GLOBAL RULES, then IMAGE 1…N saying which reference to use. Above the prompt, a line on which files to attach and in what order.

**References in Flow always have names.** When uploading through claude-flow-mcp (`cfm_upload`), give each file a `name` exactly as in the prompt: `A_retro_photo_booth`, `B_retro_tv_zone`… (letter + what it is, no brand prefix, no .jpg). After uploading, always run `cfm_list` and compare tile titles; if they do not match, `cfm_rename`, and only then hand out the prompts. The letters in the prompt (Reference A, B…) = the letters in the tile titles in Flow.

**Client folder:** if the user connected a workspace folder (see flow-studio, Step 0), create `<workspace>/<brand-slug>/` with 00_brand/products (product photos with letters A_, B_… in the name; frames from reels cropped free of overlaid text), 01_photos_diverse, 02_style, 03_photos_styled, prompts/ (social_pack.md, 01_photos_diverse.md) and passport.md.

4. **Check before handing over:** the product = the real one; people are ordinary, not plastic (realism-pass rules); realistic people or real places → note "needs an AI label".
5. **First-contact message** in `outreach_language`: **the very first message already comes with the generated images** (no separate "may I send you something?"). Structure:
   - greeting + one personal detail about their business (history, address, product, their slogan); never invent that the user visited them if they did not;
   - who the user is: "<user's first name> from `studio_name`", graphics and short films made with AI;
   - the images are made from their real products, **free and with no obligation**, usable anywhere (ideally with a note that it is AI);
   - **an unpushy video offer**: from the same products I can make a short film for the next occasion + one concrete mini idea; "you pay nothing up front, first you see the finished film";
   - a simple question at the end (e.g. "Which image fits you best?");
   - no price. 4–7 lines, light humour and 1–2 emoji, matching their profile's tone (formal greeting for older owners, casual for younger ones).
   - Remind the user to attach 3–4 of the best images, not all of them.

Then stop: the user generates in Flow and sends the best ones: a short review, one round of fixes.

## Red lines

- No fake reviews, fake customers, or "before/after" promising unrealistic results.
- Medicine/cosmetology: no promises of a healing effect, no "doctor to camera".
- Other people's photos only as a product reference for that same business, never to publish one-to-one.
- Messages are personal and spaced out, not an identical mass mailing (risk of blocking and of being spam).
