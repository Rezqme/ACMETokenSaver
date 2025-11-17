# Installation Guide

Complete step-by-step instructions for installing ACMETokenSaver hook in Claude Code.

## Prerequisites

- Claude Code installed and configured
- Node.js 14+ installed
- npm or yarn package manager

## Step 1: Clone or Download

If you haven't already, ensure the ACMETokenSaver directory exists:

```bash
cd ~/projects/personal/ACMETokenSaver
```

## Step 2: Install Dependencies

Install the TOON library:

```bash
npm install
```

This will install `@toon-format/toon` and any other dependencies.

## Step 3: Make Script Executable

Ensure the hook script has execute permissions:

```bash
chmod +x json-to-toon-hook.mjs
```

## Step 4: Test the Hook Manually

Before integrating with Claude Code, test that the hook works:

```bash
echo '{"prompt": "{\"users\": [{\"id\": 1}, {\"id\": 2}]}"}' | node json-to-toon-hook.mjs
```

You should see the prompt returned (may or may not be converted depending on size thresholds).

## Step 5: Configure Claude Code

### Option A: Using Claude Code CLI

Find your Claude Code config location:

```bash
claude --version
```

The config is typically at `~/.config/claude/config.json` (Linux/Mac) or `%APPDATA%\claude\config.json` (Windows).

### Option B: Locate Config Manually

Common locations:
- **macOS**: `~/.config/claude/config.json` or `~/Library/Application Support/Claude/config.json`
- **Linux**: `~/.config/claude/config.json`
- **Windows**: `%APPDATA%\Claude\config.json`

Create the config directory if it doesn't exist:

```bash
mkdir -p ~/.config/claude
```

### Option C: Check Current Config

If Claude Code is already configured, read your existing config:

```bash
cat ~/.config/claude/config.json
```

## Step 6: Add Hook to Config

Edit your Claude Code config file and add the `user-prompt-submit` hook:

```json
{
  "hooks": {
    "user-prompt-submit": "node ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs"
  }
}
```

**Important**: Use the full absolute path to the script, not relative paths.

### If You Have Existing Hooks

If you already have hooks configured, add this one to the existing hooks object:

```json
{
  "hooks": {
    "some-other-hook": "...",
    "user-prompt-submit": "node ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs"
  }
}
```

### Complete Config Example

A typical Claude Code config with ACMETokenSaver:

```json
{
  "apiKey": "your-api-key-here",
  "model": "claude-sonnet-4-5-20250929",
  "hooks": {
    "user-prompt-submit": "node ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs"
  }
}
```

## Step 7: Restart Claude Code

If Claude Code is currently running, restart it to pick up the new hook:

```bash
# Exit Claude Code, then start again
claude
```

## Step 8: Verify Installation

Test that the hook is working:

1. Start Claude Code
2. Paste some JSON in a code block:

````markdown
```json
{
  "items": [
    {"id": 1, "name": "item1"},
    {"id": 2, "name": "item2"},
    {"id": 3, "name": "item3"},
    {"id": 4, "name": "item4"},
    {"id": 5, "name": "item5"},
    {"id": 6, "name": "item6"},
    {"id": 7, "name": "item7"},
    {"id": 8, "name": "item8"},
    {"id": 9, "name": "item9"},
    {"id": 10, "name": "item10"}
  ]
}
```
````

3. Enable debug logging temporarily to see if conversion happens:

```bash
# Edit toon-config.json
{
  "debugLogging": true,
  ...
}
```

4. Check stderr output for conversion messages

## Troubleshooting

### Hook Not Running

**Symptom**: JSON is not being converted

**Possible causes**:
1. Path to script is incorrect
2. Script is not executable
3. Node.js is not in PATH
4. Hook syntax is incorrect in config

**Solutions**:
```bash
# Verify script exists and is executable
ls -l ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs

# Make executable
chmod +x ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs

# Verify Node.js is available
which node
node --version

# Test hook manually
echo '{"prompt":"test"}' | node ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs
```

### Permission Denied

**Symptom**: Error about permissions when running hook

**Solution**:
```bash
chmod +x ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs
```

### Module Not Found: @toon-format/toon

**Symptom**: Error about missing TOON module

**Solution**:
```bash
cd ~/projects/personal/ACMETokenSaver
npm install
```

### Hook Errors Break Claude Code

**Symptom**: Claude Code won't accept input after hook is added

**Solution**:
The hook is designed to fail gracefully and return original input on errors. However, if Claude Code itself is broken:

1. Check hook stderr output for errors
2. Test hook manually (see above)
3. Temporarily disable hook to isolate issue:

```json
{
  "hooks": {
    "_disabled_user-prompt-submit": "node ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs"
  }
}
```

### JSON Not Converting

**Symptom**: Hook runs but JSON stays as JSON

**Possible causes**:
1. JSON doesn't meet size/array thresholds
2. Structure is not uniform
3. Opt-out marker is present

**Solutions**:
1. Enable debug logging:
```json
{
  "debugLogging": true
}
```

2. Lower thresholds for testing:
```json
{
  "minArraySize": 3,
  "minCharSize": 50
}
```

3. Check for opt-out markers in your prompt

### Want to Disable Temporarily

To disable without uninstalling:

```json
{
  "enabled": false
}
```

Or comment out in Claude Code config:
```json
{
  "hooks": {
    "_disabled": "node ~/projects/personal/ACMETokenSaver/json-to-toon-hook.mjs"
  }
}
```

## Uninstallation

To remove ACMETokenSaver:

1. Remove hook from Claude Code config:
```bash
# Edit ~/.config/claude/config.json
# Remove the user-prompt-submit line
```

2. Optionally delete the directory:
```bash
rm -rf ~/projects/personal/ACMETokenSaver
```

## Next Steps

- Read [USAGE.md](./USAGE.md) for usage examples and best practices
- Read [BENCHMARKS.md](./BENCHMARKS.md) for performance data
- Configure thresholds in `toon-config.json` based on your needs

## Getting Help

If you encounter issues:

1. Enable debug logging in `toon-config.json`
2. Test hook manually with sample data
3. Check Claude Code documentation for hooks
4. Review TOON format documentation: https://github.com/toon-format/toon

---

**Installation complete! Start saving tokens with every prompt.**
