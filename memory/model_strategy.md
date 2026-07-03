---
name: model_optimization_strategy
description: Haiku-first configuration for fast, low-token usage with optional upgrades
metadata:
  type: feedback
---

## Model Strategy: Haiku Default + Sonnet Upgrade

**Default:** Haiku (configured in `~/.claude/settings.json`)
- Fastest inference
- Lowest token usage
- Best for routine tasks: reading, editing, simple coding, quick analysis

**When to upgrade to Sonnet:**
- Complex reasoning or multi-step problem solving
- Architecture design or system design decisions
- Deep code review or analysis
- Anything that feels like you need more "thinking power"

**How to switch:**
```
/model sonnet    # upgrade for this turn/session
/model haiku     # switch back
```

**Why this works:**
- Haiku handles ~90% of daily tasks efficiently
- You save tokens by defaulting to the smallest capable model
- Sonnet is still available instantly when you need it
- No performance cost — switching is fast, costs nothing

**Token math:**
- Haiku: smallest tokens + fastest inference
- Sonnet: ~3x more tokens, but better for hard problems
- Using Haiku for everything would waste capability on simple tasks; defaulting to it saves you from overpaying on routine work.
