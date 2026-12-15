---
name: write-technical-article
description: Write, rewrite, or simplify technical blog articles (bilingual EN + neutral professional ES) using Simplified Technical English, progressive disclosure, approachable senior-engineer voice, and the humanizer pass. Use whenever drafting, editing, or reviewing a blog post or long-form technical article.
---

# Write Technical Article

Produce clear, direct technical articles that read like an approachable senior engineer explaining real work to a smart colleague. Serious, grounded, and easy to scan.

## Voice and structure

1. **Progressive disclosure in every section.** Open each heading with 1 or 2 plain sentences that explain the problem and why it matters so a non-specialist understands the point. Place commands, payloads, and implementation details right below.
2. **Simplified Technical English (ASD-STE100) discipline:**
   - Keep prose sentences short (target average **<= 18 words** in English, **<= 20 words** in Spanish; flag any sentence over 25 words for splitting).
   - Put one idea in each sentence.
   - Use active voice with a concrete actor ("Run this command", "Google blocks this scope").
   - Write one action per numbered step.
   - Use one consistent term for each concept instead of rotating synonyms.
3. **Short paragraphs for scanning.** Keep narrative paragraphs to 2 to 3 lines (roughly <= 45 words). Break dense explanations into a short lead sentence plus a tight list or code block.
4. **Approachable, serious tone.** Explain trade-offs and real bugs plainly in first person where earned. Keep the register calm and professional, matching `AGENTS.md` positioning (evidence over adjectives, zero hype or jokes).
5. **Bilingual parity.** Write English (`src/content/blog/en/<slug>.md`) and neutral professional Spanish (`src/content/blog/es/<slug>.md`) with matching slugs, structure, and links.

## Workflow

### Step 1: Outline with progressive disclosure

List the headings and write the 1-sentence plain-language takeaway for each section before drafting prose.

**Done when:** a reader who skips every code block can still follow the whole argument from the headings and opening sentences alone.

### Step 2: Draft in Simplified Technical English

Draft the English version first, then adapt into neutral professional Spanish (never literal word-for-word translation). Use generic placeholders (`<YOUR_PROJECT_ID>`, `https://example.com/`, `~/.config/site-analytics/`) for every account, ID, path, or secret.

**Done when:** both EN and ES files exist with valid `src/content.config.ts` frontmatter and zero personal or confidential data.

### Step 3: Verify sources and run `humanizer`

1. Read and apply the `humanizer` skill (`~/.agents/skills/humanizer/SKILL.md`) to both EN and ES drafts: remove AI tells (not-X-but-Y contrasts, one-line closers, staged openers, forced triads, em dashes, inflated adjectives, decorative bold labels).
2. Verify every external reference URL returns `HTTP 200` before keeping it in the article.

**Done when:** both files pass a full `humanizer` sweep and every external URL is live (`HTTP 200`).

### Step 4: Mechanical readability and site verification

Run the readability and privacy check on both files:

```bash
node .agents/skills/write-technical-article/scripts/check-readability.mjs \
  src/content/blog/en/<slug>.md \
  src/content/blog/es/<slug>.md
```

Then run the repo verification checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run build`, `npm run check:links`, `npm test`).

**Done when:** readability targets pass (EN avg <= 18 words/sentence, ES avg <= 20 words/sentence, zero paragraphs > 55 words, zero em dashes, zero privacy hits) and every repo check is green.
