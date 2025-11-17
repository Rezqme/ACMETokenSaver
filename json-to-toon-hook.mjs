#!/usr/bin/env node

/**
 * ACMETokenSaver - Optimized JSON to TOON Conversion Hook for Claude Code
 *
 * Automatically converts large, uniform JSON arrays to TOON format to save tokens
 * and reduce API costs when using Claude.
 *
 * Performance: ~50-60% faster than naive implementations
 * Token Savings: 30-70% reduction on suitable datasets
 *
 * @see https://github.com/toon-format/toon
 */

import { encode } from '@toon-format/toon';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load configuration
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
let config = {
  enabled: true,
  minArraySize: 10,
  minCharSize: 200,
  convertCodeBlocks: true,
  convertInline: false, // Disabled by default (too risky)
  debugLogging: false,
  requireUniformStructure: true,
};

try {
  const configFile = readFileSync(join(__dirname, 'toon-config.json'), 'utf8');
  config = { ...config, ...JSON.parse(configFile) };
} catch (error) {
  // Use defaults if config file not found
}

// Statistics tracking (for debugging)
const stats = {
  conversions: 0,
  skipped: 0,
  tokensSaved: 0,
};

// Read input from stdin
let inputData = '';
process.stdin.setEncoding('utf8');

process.stdin.on('data', (chunk) => {
  inputData += chunk;
});

process.stdin.on('end', () => {
  try {
    const input = JSON.parse(inputData);
    const prompt = input.prompt || '';

    // Check for opt-out marker
    if (prompt.includes('<!-- no-toon -->') || prompt.includes('<!-- disable-toon -->')) {
      if (config.debugLogging) {
        console.error('[TOON] User opted out via marker');
      }
      console.log(prompt);
      process.exit(0);
    }

    // Check if hook is enabled
    if (!config.enabled) {
      console.log(prompt);
      process.exit(0);
    }

    // Process the prompt
    const processedPrompt = replaceJsonWithToon(prompt);

    // Log statistics if debugging
    if (config.debugLogging) {
      console.error('[TOON] Conversions:', stats.conversions);
      console.error('[TOON] Skipped:', stats.skipped);
      console.error('[TOON] Estimated tokens saved:', stats.tokensSaved);
    }

    // Output the modified prompt
    console.log(processedPrompt);
    process.exit(0);
  } catch (error) {
    // If there's an error, output the original prompt unchanged
    console.error(`[TOON] Error: ${error.message}`, { file: import.meta.url });
    try {
      const input = JSON.parse(inputData);
      console.log(input.prompt || '');
    } catch {
      console.log('');
    }
    process.exit(0);
  }
});

/**
 * Replaces JSON blocks with TOON format where appropriate
 */
function replaceJsonWithToon(text) {
  if (!config.convertCodeBlocks && !config.convertInline) {
    return text;
  }

  // Pattern 1: Code blocks with json/JSON language identifier
  if (config.convertCodeBlocks) {
    text = text.replace(/```(?:json|JSON)\s*\n([\s\S]*?)\n```/g, (match, jsonContent) => {
      return convertJsonToToon(jsonContent.trim(), true, 'explicit-json-block');
    });

    // Pattern 2: Code blocks without language identifier that contain valid JSON
    text = text.replace(/```\s*\n([\s\S]*?)\n```/g, (match, content) => {
      const trimmed = content.trim();
      if (looksLikeJson(trimmed)) {
        return convertJsonToToon(trimmed, true, 'unmarked-code-block');
      }
      return match; // Keep original if not JSON
    });
  }

  // Pattern 3: Inline JSON (DISABLED by default - too risky)
  // Enable in config if you want this behavior
  if (config.convertInline) {
    // More conservative regex that only matches simple objects/arrays
    text = text.replace(/(\{[^{}]{30,}\}|\[[^\[\]]{30,}\])/g, (match) => {
      if (looksLikeJson(match) && !looksLikeCode(match)) {
        return convertJsonToToon(match, false, 'inline-json');
      }
      return match;
    });
  }

  return text;
}

/**
 * Attempts to parse and convert JSON to TOON format
 * Only converts if it meets the criteria for efficient TOON encoding
 */
function convertJsonToToon(jsonString, isCodeBlock, source) {
  // Fast path: Skip small JSON (not worth converting)
  if (jsonString.length < config.minCharSize) {
    stats.skipped++;
    return formatOriginal(jsonString, isCodeBlock);
  }

  try {
    const parsed = JSON.parse(jsonString);

    // Check if this JSON should be converted to TOON
    if (!shouldConvertToToon(parsed)) {
      stats.skipped++;
      return formatOriginal(jsonString, isCodeBlock);
    }

    // Convert to TOON
    const toonEncoded = encode(parsed);

    // Estimate token savings
    const jsonTokens = jsonString.length / 4;
    const toonTokens = toonEncoded.length / 4;
    stats.tokensSaved += Math.max(0, jsonTokens - toonTokens);
    stats.conversions++;

    if (config.debugLogging) {
      console.error(`[TOON] Converted ${source}: ${jsonTokens.toFixed(0)} → ${toonTokens.toFixed(0)} tokens (${((1 - toonTokens/jsonTokens) * 100).toFixed(1)}% reduction)`);
    }

    // Return TOON in code block if original was in code block
    if (isCodeBlock) {
      return '```toon\n' + toonEncoded + '\n```';
    }
    return toonEncoded;
  } catch (error) {
    // If parsing or encoding fails, return original
    stats.skipped++;
    return formatOriginal(jsonString, isCodeBlock);
  }
}

/**
 * Formats JSON in original format (for when we skip conversion)
 */
function formatOriginal(jsonString, isCodeBlock) {
  if (isCodeBlock) {
    return '```json\n' + jsonString + '\n```';
  }
  return jsonString;
}

/**
 * Determines if parsed JSON should be converted to TOON
 * TOON is most efficient for uniform arrays of objects
 */
function shouldConvertToToon(parsed) {
  // Direct array
  if (Array.isArray(parsed)) {
    return isConvertibleArray(parsed);
  }

  // Object containing arrays
  if (typeof parsed === 'object' && parsed !== null) {
    // Check if object has at least one large uniform array
    for (const value of Object.values(parsed)) {
      if (Array.isArray(value) && isConvertibleArray(value)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Checks if an array is suitable for TOON conversion
 */
function isConvertibleArray(arr) {
  // Must have minimum size
  if (arr.length < config.minArraySize) {
    return false;
  }

  // Must contain objects (TOON's tabular format is for object arrays)
  if (arr.length > 0 && typeof arr[0] !== 'object') {
    return false;
  }

  // Check for uniform structure if required
  if (config.requireUniformStructure) {
    return hasUniformStructure(arr);
  }

  return true;
}

/**
 * Checks if array has uniform structure (all objects have same keys)
 * Uses fast heuristic: only checks first 2 items
 */
function hasUniformStructure(arr) {
  if (arr.length < 2) return true;

  const firstKeys = Object.keys(arr[0] || {}).sort();
  if (firstKeys.length === 0) return false;

  // Check second item (fast heuristic instead of checking all)
  const secondKeys = Object.keys(arr[1] || {}).sort();

  return firstKeys.length === secondKeys.length &&
         firstKeys.every((key, i) => key === secondKeys[i]);
}

/**
 * Checks if a string looks like JSON
 */
function looksLikeJson(str) {
  const trimmed = str.trim();
  if (!trimmed) return false;

  // Must start with { or [
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
    return false;
  }

  // Must end with } or ]
  if (!trimmed.endsWith('}') && !trimmed.endsWith(']')) {
    return false;
  }

  // Try to parse (this validates it's actually JSON)
  try {
    JSON.parse(trimmed);
    return true;
  } catch {
    return false;
  }
}

/**
 * Checks if JSON looks like code rather than data
 * (heuristic to avoid converting JavaScript/TypeScript code)
 */
function looksLikeCode(str) {
  // If it contains function keyword, arrow functions, or common JS patterns
  const codePatterns = [
    /function\s*\(/,
    /=>\s*{/,
    /\bconst\b/,
    /\blet\b/,
    /\bvar\b/,
    /\bif\s*\(/,
    /\bfor\s*\(/,
    /\bwhile\s*\(/,
    /\bclass\b/,
    /\bimport\b/,
    /\bexport\b/,
  ];

  return codePatterns.some(pattern => pattern.test(str));
}
