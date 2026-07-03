# TOOLS.md - Local Notes

Skills define _how_ tools work. This file is for _your_ specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:

- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras

- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH

- home-server → 192.168.1.100, user: admin

### TTS

- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

## Firecrawl (installed 2026-07-03)

- Skill: `firecrawl-cli` (installed to `skills/firecrawl-cli/`)
- CLI binary: `firecrawl` (global npm, v1.19.23)
- Auth: `FIRECRAWL_API_KEY` exported in `~/.zshrc` — persists across sessions. New shells auto-load; for the current shell use `source ~/.zshrc` or pass inline.
- Check credits: `firecrawl --status`
- Use for: dropshipping product research, competitor price tracking, scraping trending sites (ProductHunt, AliExpress, TikTok Shop, Amazon bestsellers)
- Common commands:
  - `firecrawl scrape <url> --only-main-content` — clean markdown
  - `firecrawl search "<query>"` — web search + scrape
  - `firecrawl crawl <url> --limit 50 --wait` — bulk site crawl
  - `firecrawl agent "<prompt>" --wait` — NL-driven web agent

---

Add whatever helps you do your job. This is your cheat sheet.

## Related

- [Agent workspace](/concepts/agent-workspace)
