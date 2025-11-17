# Usage Guide

Learn how to effectively use ACMETokenSaver to maximize token savings while avoiding pitfalls.

## Basic Usage

Once installed, ACMETokenSaver runs automatically on all your Claude Code prompts. You don't need to do anything special - just use Claude Code normally!

## What Gets Converted

### ✅ WILL Convert

**Large uniform arrays in code blocks:**

````markdown
```json
{
  "employees": [
    {"id": 1, "name": "Alice", "dept": "Engineering", "salary": 95000},
    {"id": 2, "name": "Bob", "dept": "Sales", "salary": 75000},
    {"id": 3, "name": "Carol", "dept": "Engineering", "salary": 105000},
    {"id": 4, "name": "David", "dept": "Marketing", "salary": 70000},
    {"id": 5, "name": "Eve", "dept": "Engineering", "salary": 98000},
    {"id": 6, "name": "Frank", "dept": "Sales", "salary": 72000},
    {"id": 7, "name": "Grace", "dept": "HR", "salary": 68000},
    {"id": 8, "name": "Henry", "dept": "Engineering", "salary": 110000},
    {"id": 9, "name": "Iris", "dept": "Sales", "salary": 77000},
    {"id": 10, "name": "Jack", "dept": "Engineering", "salary": 102000}
  ]
}
```
````

**Becomes:**

````markdown
```toon
employees[10]{id,name,dept,salary}:
  1,Alice,Engineering,95000
  2,Bob,Sales,75000
  3,Carol,Engineering,105000
  4,David,Marketing,70000
  5,Eve,Engineering,98000
  6,Frank,Sales,72000
  7,Grace,HR,68000
  8,Henry,Engineering,110000
  9,Iris,Sales,77000
  10,Jack,Engineering,102000
```
````

**Token savings: ~65%**

### ❌ WON'T Convert

**Small arrays (< 10 items):**
```json
{
  "users": [
    {"id": 1, "name": "Alice"},
    {"id": 2, "name": "Bob"}
  ]
}
```
*Reason: Too small, not worth the conversion overhead*

**Non-uniform structures:**
```json
{
  "items": [
    {"id": 1, "name": "Item 1", "price": 10},
    {"id": 2, "name": "Item 2", "details": {"weight": 5, "color": "red"}},
    {"id": 3, "title": "Different keys entirely"}
  ]
}
```
*Reason: Objects have different structures (not uniform)*

**Code (not data):**
```javascript
const config = {
  api: "https://example.com",
  timeout: 5000,
  retries: 3
};
```
*Reason: Detected as code, not data*

**Inline JSON (by default):**
```
Here's some data: {"key": "value"} that I want to discuss.
```
*Reason: `convertInline` is disabled by default (too risky)*

## Controlling Conversion

### Opt-Out for Specific Messages

Use HTML comments to disable conversion for a specific prompt:

````markdown
<!-- no-toon -->

```json
{
  "data": "This will stay as JSON even if it meets criteria"
}
```
````

Alternative opt-out markers:
- `<!-- no-toon -->`
- `<!-- disable-toon -->`

### Global Configuration

Edit `toon-config.json` to control behavior:

```json
{
  "enabled": true,              // Master switch
  "minArraySize": 10,           // Items required
  "minCharSize": 200,           // Min JSON size
  "convertCodeBlocks": true,    // Convert code blocks
  "convertInline": false,       // Convert inline (risky!)
  "debugLogging": false,        // See stats
  "requireUniformStructure": true  // Enforce uniformity
}
```

## Real-World Scenarios

### Scenario 1: Database Query Results

**Perfect for TOON!**

```sql
SELECT * FROM orders WHERE date > '2024-01-01'
```

When you paste the results in Claude Code:

````markdown
Analyze these orders:

```json
{
  "orders": [
    {"order_id": 1001, "customer": "ACME Corp", "amount": 5000, "status": "completed"},
    {"order_id": 1002, "customer": "Beta LLC", "amount": 7500, "status": "pending"},
    ... (100 more rows)
  ]
}
```
````

ACMETokenSaver automatically converts this to TOON, saving ~70% tokens.

### Scenario 2: CSV Data Analysis

**Perfect for TOON!**

When you convert a CSV to JSON to send to Claude:

````markdown
Help me analyze this customer data:

```json
{
  "customers": [
    {"id": "C001", "name": "Alice Inc", "revenue": 50000, "region": "West"},
    {"id": "C002", "name": "Bob & Co", "revenue": 75000, "region": "East"},
    ... (50 more customers)
  ]
}
```
````

Automatically converted to TOON for massive savings.

### Scenario 3: API Response Debugging

**Use with caution!**

````markdown
This API response is giving me errors:

```json
{
  "status": 200,
  "data": {
    "user": {"id": 1, "name": "Alice"},
    "permissions": ["read", "write"]
  }
}
```
````

This might NOT convert because:
- Nested structure (not ideal for TOON)
- Small size
- Mixed data types

If you want to ensure it stays as JSON for debugging:

````markdown
<!-- no-toon -->

This API response is giving me errors:
...
````

### Scenario 4: Code Review

**Don't convert!**

````markdown
Review this config object:

```javascript
const config = {
  api: "https://api.example.com",
  timeout: 5000
};
```
````

Won't convert because:
- Detected as code (has `const` keyword)
- Language is `javascript`, not `json`

### Scenario 5: Documentation Examples

**Opt-out recommended:**

When writing documentation about JSON:

````markdown
<!-- no-toon -->

Here's how to format the JSON request:

```json
{
  "action": "create",
  "params": {...}
}
```
````

Use opt-out marker because you're teaching about JSON format, not sending data.

## Best Practices

### ✅ DO

1. **Use for tabular data**: Database dumps, CSV exports, analytics data
2. **Use for uniform arrays**: Lists of products, users, transactions
3. **Let it run automatically**: Trust the smart detection
4. **Use opt-out when discussing formats**: When you're teaching/documenting JSON itself
5. **Enable debug logging initially**: See what's being converted

### ❌ DON'T

1. **Enable `convertInline`**: Too risky for false positives
2. **Lower thresholds too much**: Defeats the purpose (tiny arrays don't save much)
3. **Use for nested data**: TOON is for flat, tabular data
4. **Forget opt-out markers**: Use them when you need exact JSON format
5. **Expect conversion on small data**: Under 10 items won't convert

## Understanding Debug Output

Enable debug logging to see what's happening:

```json
{
  "debugLogging": true
}
```

Example stderr output:

```
[TOON] Converted explicit-json-block: 584 → 227 tokens (61.1% reduction)
[TOON] Conversions: 1
[TOON] Skipped: 2
[TOON] Estimated tokens saved: 357
```

This tells you:
- What was converted and why
- How many tokens were saved
- What was skipped (and why if you're in verbose mode)

## Common Questions

### Q: Will this break my existing workflows?

**A:** No. The hook only converts when safe and beneficial. Your code examples, small JSON snippets, and irregular data all stay as-is.

### Q: What if Claude doesn't understand TOON?

**A:** Claude understands TOON well (it was designed for LLMs). In testing, TOON actually has better accuracy than JSON (73.9% vs 69.7%).

### Q: Can I convert everything to TOON manually?

**A:** Yes! Use the TOON library directly:

```javascript
import { encode } from '@toon-format/toon';
const toonString = encode(jsonData);
```

### Q: Does this slow down my prompts?

**A:** Negligible. The hook adds <1ms per prompt. The token savings far outweigh any processing time.

### Q: What if I want to see the TOON format?

**A:** Enable debug logging, or check the examples in this directory.

### Q: Can I use this with other LLMs?

**A:** Yes! TOON works with any LLM. The hook is Claude Code-specific, but you can use the TOON library directly with other tools.

## Advanced Configuration

### Aggressive Mode (Maximum Savings)

For maximum token savings at the cost of some risk:

```json
{
  "minArraySize": 5,
  "minCharSize": 100,
  "convertInline": true,  // RISKY!
  "requireUniformStructure": false
}
```

**Warning**: This may cause false positives. Use with caution.

### Conservative Mode (Maximum Safety)

For maximum safety with less savings:

```json
{
  "minArraySize": 20,
  "minCharSize": 500,
  "convertInline": false,
  "requireUniformStructure": true
}
```

This only converts very large, very uniform datasets.

### Custom Mode (Balanced)

Recommended for most users:

```json
{
  "minArraySize": 10,
  "minCharSize": 200,
  "convertInline": false,
  "requireUniformStructure": true
}
```

This is the default configuration.

## Examples Directory

Check the `examples/` directory for:
- Sample data that converts well
- Before/after comparisons
- Edge cases that don't convert

## Need Help?

- Review [INSTALLATION.md](./INSTALLATION.md) for setup issues
- Review [BENCHMARKS.md](./BENCHMARKS.md) for performance data
- Check TOON docs: https://github.com/toon-format/toon
- Enable debug logging to see what's happening

---

**Happy token saving!**
