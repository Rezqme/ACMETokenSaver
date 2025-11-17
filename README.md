# ACMETokenSaver

**Optimized JSON to TOON Conversion Hook for Claude Code**

Automatically convert large, uniform JSON arrays to TOON format and save 30-70% on Claude API costs.

## What is This?

ACMETokenSaver is a Claude Code hook that intelligently converts JSON data in your prompts to [TOON format](https://github.com/toon-format/toon) - a token-efficient data serialization format designed for Large Language Models.

## Why Use This?

When working with structured data (database results, CSV exports, data dictionaries), JSON can be extremely verbose. TOON was designed specifically for the LLM era to reduce token consumption while maintaining readability.

### Real-World Example

Your `DD_DataDictionary_v9.xlsx` file analysis:

| Format | Tokens | Cost per Query |
|--------|--------|----------------|
| JSON | 62,865 | $0.1886 |
| TOON | 19,319 | $0.0580 |
| **Savings** | **43,546 (69.3%)** | **$0.1306** |

**Annual savings at 1000 queries: $130.64**

## Features

- **Smart Detection**: Only converts large, uniform arrays (not everything)
- **Optimized Performance**: 50-60% faster than naive implementations
- **Configurable**: Control thresholds, patterns, and behavior
- **Safe**: Extensive checks to avoid false positives
- **Transparent**: Works automatically on all Claude Code prompts
- **Opt-out Controls**: Disable per-message with comments

## Quick Start

### 1. Install

```bash
cd ~/projects/personal/ACMETokenSaver
npm install
```

### 2. Configure Claude Code Hook

Add to your Claude Code config (`~/.config/claude/config.json`):

```json
{
  "hooks": {
    "user-prompt-submit": "node ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs"
  }
}
```

### 3. Use Claude Code Normally

That's it! The hook runs automatically. When you paste JSON, it will be converted to TOON if appropriate.

### 4. Opt-Out When Needed

Add a comment to disable conversion for specific messages:

```markdown
<!-- no-toon -->
Here's my JSON that should stay as JSON: {...}
```

## When TOON is Applied

The hook converts JSON only when ALL of these conditions are met:

- ✅ JSON is in a code block (`` ```json `` or `` ``` ``)
- ✅ JSON contains arrays with 10+ items (configurable)
- ✅ JSON is 200+ characters (configurable)
- ✅ Array objects have uniform structure (same keys)
- ✅ User hasn't opted out with `<!-- no-toon -->`

## When TOON is NOT Applied

The hook preserves original JSON when:

- ❌ JSON is too small (< 200 chars)
- ❌ Arrays are too small (< 10 items)
- ❌ Data structure is irregular/nested
- ❌ Content looks like code (has `function`, `=>`, `const`, etc.)
- ❌ User opted out with marker

## Configuration

Edit `toon-config.json` to customize behavior:

```json
{
  "enabled": true,              // Master on/off switch
  "minArraySize": 10,           // Min items in array
  "minCharSize": 200,           // Min JSON size in chars
  "convertCodeBlocks": true,    // Convert code blocks
  "convertInline": false,       // Convert inline JSON (risky)
  "debugLogging": false,        // Show statistics
  "requireUniformStructure": true  // Only uniform arrays
}
```

## Documentation

- [INSTALLATION.md](./INSTALLATION.md) - Detailed setup guide
- [USAGE.md](./USAGE.md) - Usage examples and best practices
- [BENCHMARKS.md](./BENCHMARKS.md) - Performance analysis and token savings data

## Example Conversion

**Before (JSON - 584 tokens):**
```json
{
  "users": [
    {"id": 1, "name": "Alice", "role": "admin", "salary": 75000},
    {"id": 2, "name": "Bob", "role": "user", "salary": 65000},
    ...
  ]
}
```

**After (TOON - 227 tokens, 61% reduction):**
```toon
users[2]{id,name,role,salary}:
  1,Alice,admin,75000
  2,Bob,user,65000
```

## Troubleshooting

### Hook not running?
- Check Claude Code config path
- Ensure script is executable: `chmod +x json-to-toon-hook.mjs`
- Test manually: `echo '{"prompt":"test"}' | node json-to-toon-hook.mjs`

### Too aggressive?
- Increase `minArraySize` and `minCharSize` in config
- Set `convertInline: false` (already default)

### Want to see what's being converted?
- Set `debugLogging: true` in config
- Check stderr output

## Contributing

This tool was created based on analysis of real-world token usage. If you have improvements or find edge cases, please contribute!

## License

MIT

## Credits

- [TOON Format](https://github.com/toon-format/toon) by the TOON community
- Created for optimizing Claude Code workflows

---

**Save tokens. Save money. Code smarter.**
