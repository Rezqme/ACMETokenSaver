# Edge Cases & What Doesn't Convert

Understanding when ACMETokenSaver skips conversion helps you set proper expectations.

## Case 1: Too Small - Below Size Threshold

### Input
```json
{
  "users": [
    {"id": 1, "name": "Alice"},
    {"id": 2, "name": "Bob"},
    {"id": 3, "name": "Carol"}
  ]
}
```

**Why it doesn't convert**:
- Only 3 items (default `minArraySize` is 10)
- ~120 characters (default `minCharSize` is 200)

**Result**: Stays as JSON

**Override**: Lower thresholds in `toon-config.json`
```json
{
  "minArraySize": 3,
  "minCharSize": 50
}
```

---

## Case 2: Non-Uniform Structure

### Input
```json
{
  "items": [
    {"id": 1, "name": "Item 1", "price": 10.00},
    {"id": 2, "title": "Item 2", "cost": 15.00},
    {"id": 3, "name": "Item 3", "details": {"color": "red"}},
    {"id": 4, "name": "Item 4", "price": 12.00, "discount": 0.1}
  ]
}
```

**Why it doesn't convert**:
- Item 1: has `name` and `price`
- Item 2: has `title` and `cost` (different keys!)
- Item 3: has nested `details` object
- Item 4: has extra `discount` field

**Result**: Stays as JSON (not uniform structure)

**Note**: TOON requires all objects in an array to have the same keys

---

## Case 3: Deeply Nested Data

### Input
```json
{
  "company": {
    "name": "ACME Corp",
    "departments": [
      {
        "name": "Engineering",
        "employees": [
          {"id": 1, "name": "Alice", "projects": [{"id": 101, "name": "Project A"}]},
          {"id": 2, "name": "Bob", "projects": [{"id": 102, "name": "Project B"}]}
        ]
      }
    ]
  }
}
```

**Why it doesn't convert**:
- Multiple levels of nesting (company → departments → employees → projects)
- TOON excels at flat tabular data, not hierarchical structures

**Result**: Stays as JSON

**Alternative**: Flatten the data before sending to Claude

---

## Case 4: Mixed Data Types in Array

### Input
```json
{
  "data": [
    {"id": 1, "value": "string"},
    {"id": 2, "value": 123},
    {"id": 3, "value": true},
    {"id": 4, "value": null},
    {"id": 5, "value": {"nested": "object"}}
  ]
}
```

**Why it might not convert well**:
- Same keys but values have different types
- TOON handles this, but the nested object in row 5 makes structure non-uniform

**Result**: Likely stays as JSON (due to nested object)

---

## Case 5: JavaScript Code (Not Data)

### Input
```javascript
const config = {
  apiUrl: "https://api.example.com",
  timeout: 5000,
  retries: 3,
  handlers: {
    onSuccess: () => console.log("Success"),
    onError: () => console.log("Error")
  }
};
```

**Why it doesn't convert**:
- Contains `const` keyword (code pattern detection)
- Contains arrow functions `=>`
- Language is `javascript`, not `json`

**Result**: Stays as-is (correctly identified as code)

---

## Case 6: JSON in Documentation

### Input
````markdown
Here's an example API response:

```json
{
  "status": "ok",
  "data": {"message": "Hello"}
}
```
````

**Why you might NOT want conversion**:
- You're teaching about JSON format
- You want the example to show JSON, not TOON

**Solution**: Use opt-out marker
````markdown
<!-- no-toon -->

Here's an example API response:

```json
{
  "status": "ok",
  "data": {"message": "Hello"}
}
```
````

**Result**: Stays as JSON even if it would normally convert

---

## Case 7: API Error Response Debugging

### Input
```json
{
  "error": {
    "code": 400,
    "message": "Bad Request",
    "details": {
      "field": "email",
      "reason": "invalid format"
    }
  }
}
```

**Why it doesn't convert**:
- Not an array (TOON is optimized for arrays of objects)
- Small size
- Nested structure

**Result**: Stays as JSON (correctly, as you need to see exact structure for debugging)

---

## Case 8: Sparse Arrays with Many Nulls

### Input
```json
{
  "records": [
    {"id": 1, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 2, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 3, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 4, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 5, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 6, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 7, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 8, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 9, "field1": "value", "field2": null, "field3": null, "field4": null},
    {"id": 10, "field1": "value", "field2": null, "field3": null, "field4": null}
  ]
}
```

**Why this DOES convert (great for TOON!)**:
- 10 items (meets threshold)
- Uniform structure
- Many nulls = perfect for TOON (nulls become empty commas)

**TOON result**:
```toon
records[10]{id,field1,field2,field3,field4}:
  1,value,,,
  2,value,,,
  3,value,,,
  4,value,,,
  5,value,,,
  6,value,,,
  7,value,,,
  8,value,,,
  9,value,,,
  10,value,,,
```

**Savings**: Massive! `"field2": null` becomes just `,`

---

## Case 9: String Values with Commas

### Input
```json
{
  "addresses": [
    {"id": 1, "street": "123 Main St", "city": "Boston, MA", "zip": "02101"},
    {"id": 2, "street": "456 Oak Ave", "city": "Portland, OR", "zip": "97201"},
    {"id": 3, "street": "789 Pine Rd", "city": "Austin, TX", "zip": "78701"}
  ]
}
```

**Why this is tricky**:
- City values contain commas ("Boston, MA")
- TOON uses commas as delimiters

**How ACMETokenSaver handles it**:
- Automatically quotes values with commas: `"Boston, MA"`

**TOON result**:
```toon
addresses[3]{id,street,city,zip}:
  1,123 Main St,"Boston, MA",02101
  2,456 Oak Ave,"Portland, OR",97201
  3,789 Pine Rd,"Austin, TX",78701
```

**Result**: Converts successfully ✅

---

## Case 10: Inline JSON (Disabled by Default)

### Input
```
Here's some data: {"users": [{"id": 1}, {"id": 2}]} that I want to discuss.
```

**Why it doesn't convert**:
- `convertInline` is `false` by default
- Too risky (might convert JSON fragments in unexpected places)

**Result**: Stays as-is

**To enable** (not recommended):
```json
{
  "convertInline": true
}
```

---

## Case 11: JSON5 / Relaxed JSON

### Input
```json5
{
  users: [  // Comments allowed
    {id: 1, name: 'Alice'},  // Unquoted keys, single quotes
    {id: 2, name: 'Bob',},   // Trailing comma
  ]
}
```

**Why it doesn't convert**:
- Not valid JSON (fails `JSON.parse()`)
- JSON5 syntax not supported

**Result**: Stays as-is (parse error, falls back to original)

---

## Case 12: Very Large Arrays (500+ items)

### Input
```json
{
  "records": [
    // ... 500 identical structure objects ...
  ]
}
```

**Why this DOES convert (perfect case!)**:
- Large dataset
- Uniform structure
- TOON's tabular format shines here

**Result**: Massive token savings (70-75% reduction)

---

## Summary: Conversion Decision Tree

```
Does JSON contain arrays?
├─ No → Keep JSON
└─ Yes
    ├─ Array has < 10 items?
    │   ├─ Yes → Keep JSON
    │   └─ No → Continue
    ├─ JSON is < 200 chars?
    │   ├─ Yes → Keep JSON
    │   └─ No → Continue
    ├─ Objects have uniform structure?
    │   ├─ No → Keep JSON
    │   └─ Yes → Continue
    ├─ Contains code patterns?
    │   ├─ Yes → Keep JSON
    │   └─ No → Continue
    ├─ User opted out?
    │   ├─ Yes → Keep JSON
    │   └─ No → Convert to TOON! 🎉
```

---

## Testing Your Own Data

Want to know if your data will convert?

1. Check array size: `≥ 10 items`?
2. Check total size: `≥ 200 chars`?
3. Check structure: All objects have same keys?
4. Check nesting: Mostly flat data?

If all answers are YES → Will likely convert ✅

---

## Quick Reference

| Criteria | Threshold | Converts? |
|----------|-----------|-----------|
| Array size | < 10 items | ❌ |
| Array size | ≥ 10 items | ✅ (if other criteria met) |
| JSON size | < 200 chars | ❌ |
| JSON size | ≥ 200 chars | ✅ (if other criteria met) |
| Uniform structure | No | ❌ |
| Uniform structure | Yes | ✅ (if other criteria met) |
| Deeply nested | Yes | ❌ |
| Flat/tabular | Yes | ✅ (if other criteria met) |
| Code patterns | Detected | ❌ |
| Pure data | Yes | ✅ (if other criteria met) |
| Opt-out marker | Present | ❌ |
| No opt-out | - | ✅ (if other criteria met) |

---

**When in doubt, let the hook decide - it's conservative by design!**
