const fs = require("node:fs");
const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");
const DEFAULT_DATA_FILE = fs.existsSync(path.join(ROOT_DIR, "src/pages/changelog-data.yaml"))
  ? path.join(ROOT_DIR, "src/pages/changelog-data.yaml")
  : path.join(ROOT_DIR, "src/pages/changelog-data.yml");
const DEFAULT_SETTINGS_FILE = path.join(ROOT_DIR, "src/pages/changelog-settings.yaml");

const ALLOWED_TOP_KEYS = new Set(["modules", "rssfeed", "releases"]);
const ALLOWED_RELEASE_KEYS = new Set(["version", "date", "kind", "title", "summary", "breaking", "changes"]);
const ALLOWED_CHANGE_KEYS = new Set(["type", "text", "list", "modules", "language", "code", "action", "open"]);

const DOUBLE_QUOTED_ESCAPES = {
  "\\": "\\",
  '"': '"',
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
};

/**
 * Walks characters outside single/double quotes and invokes `onUnquotedChar`.
 * Throws on unclosed quotes or mismatched flow brackets/braces.
 */
function scanUnquotedText(text, onUnquotedChar, lineNumber) {
  let isInDoubleQuotes = false;
  let isInSingleQuotes = false;
  let bracketDepth = 0;
  let braceDepth = 0;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (isInDoubleQuotes) {
      if (character === "\\" && index + 1 < text.length) {
        index += 1;
      } else if (character === '"') {
        isInDoubleQuotes = false;
      }
      continue;
    }

    if (isInSingleQuotes) {
      if (character === "'" && text[index + 1] === "'") {
        index += 1;
      } else if (character === "'") {
        isInSingleQuotes = false;
      }
      continue;
    }

    if (character === '"') {
      isInDoubleQuotes = true;
      continue;
    }

    if (character === "'") {
      isInSingleQuotes = true;
      continue;
    }

    if (character === "]" || character === "}") {
      if (character === "]") bracketDepth -= 1;
      else braceDepth -= 1;
      if (bracketDepth < 0 || braceDepth < 0) {
        throw new YamlSyntaxError(`Unmatched '${character}'`, lineNumber);
      }
    }

    const isTopLevel = bracketDepth === 0 && braceDepth === 0;
    const result = onUnquotedChar(character, index, isTopLevel);
    if (result !== undefined) {
      return result;
    }

    if (character === "[") bracketDepth += 1;
    else if (character === "{") braceDepth += 1;
  }

  if (isInDoubleQuotes || isInSingleQuotes) {
    throw new YamlSyntaxError("Unterminated quoted string", lineNumber);
  }
  if (bracketDepth !== 0 || braceDepth !== 0) {
    throw new YamlSyntaxError("Unclosed flow collection ('[' or '{')", lineNumber);
  }

  return undefined;
}

class YamlSyntaxError extends Error {
  constructor(message, line) {
    super(line ? `${message} at line ${line}` : message);
    this.name = "YamlSyntaxError";
    this.line = line;
  }
}

function stripComment(line) {
  if (!line.includes("#")) {
    return line.trimEnd();
  }

  let inDouble = false;
  let inSingle = false;
  let commentIndex = -1;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"' && !inSingle) {
      if (!inDouble || line[i - 1] !== "\\") {
        inDouble = !inDouble;
      }
    } else if (ch === "'" && !inDouble) {
      if (inSingle) {
        if (line[i + 1] === "'") {
          i += 1;
        } else {
          inSingle = false;
        }
      } else if (i === 0 || /[\s,:\[{\-]/.test(line[i - 1])) {
        inSingle = true;
      }
    } else if (ch === "#" && !inDouble && !inSingle) {
      if (i === 0 || /\s/.test(line[i - 1])) {
        commentIndex = i;
        break;
      }
    }
  }

  const withoutComment = commentIndex === -1 ? line : line.slice(0, commentIndex);
  return withoutComment.trimEnd();
}

function unescapeDoubleQuoted(quotedText) {
  return quotedText.replace(
    /\\(\\|"|\/|b|f|n|r|t|u([0-9a-fA-F]{4}))/g,
    (fullMatch, escapeCode, hexCode) => {
      if (escapeCode.startsWith("u")) {
        return String.fromCharCode(parseInt(hexCode, 16));
      }
      return DOUBLE_QUOTED_ESCAPES[escapeCode] ?? fullMatch;
    }
  );
}

function splitTopLevel(content, delimiter, lineNumber) {
  const parts = [];
  let segmentStart = 0;

  scanUnquotedText(
    content,
    (character, index, isTopLevel) => {
      if (character === delimiter && isTopLevel) {
        parts.push(content.slice(segmentStart, index).trim());
        segmentStart = index + 1;
      }
    },
    lineNumber
  );

  const trailingSegment = content.slice(segmentStart).trim();
  if (trailingSegment.length > 0) {
    parts.push(trailingSegment);
  }

  return parts;
}

function splitKeyValue(text, lineNumber) {
  const colonIndex = scanUnquotedText(
    text,
    (character, index, isTopLevel) => {
      const hasTrailingWhitespace = index + 1 === text.length || /\s/.test(text[index + 1]);
      if (character === ":" && isTopLevel && hasTrailingWhitespace) {
        return index;
      }
    },
    lineNumber
  );

  if (colonIndex === undefined) return null;

  const rawKey = text.slice(0, colonIndex).trim();
  const rawValue = text.slice(colonIndex + 1).trim();

  if (!rawKey) {
    throw new YamlSyntaxError("Empty mapping key", lineNumber);
  }

  return {
    key: String(parseScalar(rawKey, lineNumber)),
    rawValue,
  };
}

function parseScalar(rawValue, lineNumber) {
  const trimmedValue = rawValue.trim();
  if (!trimmedValue || trimmedValue === "null" || trimmedValue === "~") return null;

  if (trimmedValue.startsWith('"') && trimmedValue.endsWith('"') && trimmedValue.length >= 2) {
    return unescapeDoubleQuoted(trimmedValue.slice(1, -1));
  }

  if (trimmedValue.startsWith("'") && trimmedValue.endsWith("'") && trimmedValue.length >= 2) {
    return trimmedValue.slice(1, -1).replace(/''/g, "'");
  }

  if (trimmedValue.startsWith('"') || trimmedValue.startsWith("'")) {
    throw new YamlSyntaxError("Unterminated or malformed quoted scalar", lineNumber);
  }

  if (trimmedValue.startsWith("[") && trimmedValue.endsWith("]")) {
    const innerContent = trimmedValue.slice(1, -1).trim();
    return innerContent ? splitTopLevel(innerContent, ",", lineNumber).map((v) => parseScalar(v, lineNumber)) : [];
  }

  if (trimmedValue.startsWith("{") && trimmedValue.endsWith("}")) {
    const innerContent = trimmedValue.slice(1, -1).trim();
    if (!innerContent) return {};

    const flowMapping = {};
    for (const entry of splitTopLevel(innerContent, ",", lineNumber)) {
      const keyValue = splitKeyValue(entry, lineNumber);
      if (!keyValue) {
        throw new YamlSyntaxError(`Invalid flow mapping entry "${entry}"`, lineNumber);
      }
      flowMapping[keyValue.key] = parseScalar(keyValue.rawValue, lineNumber);
    }
    return flowMapping;
  }

  if (trimmedValue === "true") return true;
  if (trimmedValue === "false") return false;
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(trimmedValue)) return Number(trimmedValue);

  return trimmedValue;
}

function isBlockScalarIndicator(rawValue) {
  return rawValue === "|" || rawValue === ">" || /^[|>][+-]$/.test(rawValue);
}

function foldBlockLines(lines) {
  const paragraphs = [];
  let currentParagraph = [];

  for (const line of lines) {
    if (line === "") {
      if (currentParagraph.length > 0) {
        paragraphs.push(currentParagraph.join(" "));
        currentParagraph = [];
      } else {
        paragraphs.push("");
      }
    } else {
      currentParagraph.push(line);
    }
  }

  if (currentParagraph.length > 0) {
    paragraphs.push(currentParagraph.join(" "));
  }

  return paragraphs.join("\n");
}

function parseBlockScalar(rawLines, startLineIndex, parentIndent, indicator) {
  const blockStyle = indicator[0];
  const chompingIndicator = indicator.slice(1);
  const collectedLines = [];
  let blockIndent = null;
  let lineIndex = startLineIndex;

  while (lineIndex < rawLines.length) {
    const line = rawLines[lineIndex];
    if (line.trim() === "") {
      collectedLines.push("");
      lineIndex += 1;
      continue;
    }

    const leadingWhitespace = line.match(/^\s*/)[0];
    if (leadingWhitespace.includes("\t")) {
      throw new YamlSyntaxError("Tab indentation is not allowed in YAML block scalars", lineIndex + 1);
    }

    const indent = line.search(/\S/);
    if (blockIndent === null) {
      if (indent <= parentIndent) break;
      blockIndent = indent;
    } else if (indent < blockIndent) {
      if (indent > parentIndent) {
        throw new YamlSyntaxError(
          `Inconsistent block scalar indentation (expected at least ${blockIndent} spaces, found ${indent})`,
          lineIndex + 1
        );
      }
      break;
    }

    collectedLines.push(line.slice(blockIndent));
    lineIndex += 1;
  }

  while (
    collectedLines.length > 0 &&
    collectedLines[collectedLines.length - 1] === "" &&
    chompingIndicator !== "+"
  ) {
    collectedLines.pop();
  }

  let blockText = blockStyle === ">" ? foldBlockLines(collectedLines) : collectedLines.join("\n");
  if (chompingIndicator !== "-" && blockText.length > 0) {
    blockText += "\n";
  }

  return { value: blockText, nextLineIndex: lineIndex };
}

function tokenizeLines(yamlContent) {
  const rawLines = yamlContent.replace(/\r\n/g, "\n").split("\n");
  const tokens = [];

  for (let lineIndex = 0; lineIndex < rawLines.length; lineIndex += 1) {
    const rawLine = rawLines[lineIndex];
    const lineNumber = lineIndex + 1;
    const leadingWhitespace = rawLine.match(/^\s*/)[0];
    if (leadingWhitespace.includes("\t") && rawLine.trim().length > 0) {
      throw new YamlSyntaxError("Tab indentation is not allowed in YAML", lineNumber);
    }

    const cleanedLine = stripComment(rawLine, lineNumber);
    if (!cleanedLine.trim()) continue;
    if (cleanedLine.trim() === "---" || cleanedLine.trim() === "...") continue;

    tokens.push({
      indent: cleanedLine.search(/\S/),
      text: cleanedLine.trim(),
      rawLineIndex: lineIndex,
      lineNumber,
    });
  }

  return { rawLines, tokens };
}

function isSequenceItem(text) {
  return text === "-" || text.startsWith("- ");
}

function resolveFieldValue(context, tokenIndex, rawValue, containerIndent) {
  const { tokens, rawLines } = context;
  const currentToken = tokens[tokenIndex];

  if (isBlockScalarIndicator(rawValue)) {
    const block = parseBlockScalar(
      rawLines,
      currentToken.rawLineIndex + 1,
      currentToken.indent,
      rawValue
    );

    let nextTokenIndex = tokenIndex + 1;
    while (nextTokenIndex < tokens.length && tokens[nextTokenIndex].rawLineIndex < block.nextLineIndex) {
      nextTokenIndex += 1;
    }
    return { value: block.value, nextIndex: nextTokenIndex };
  }

  if (rawValue === "") {
    const nextToken = tokens[tokenIndex + 1];
    const hasNestedBlock =
      nextToken &&
      (nextToken.indent > containerIndent ||
        (nextToken.indent === containerIndent && isSequenceItem(nextToken.text)));

    if (!hasNestedBlock) {
      return { value: null, nextIndex: tokenIndex + 1 };
    }
    return parseNode(context, tokenIndex + 1, nextToken.indent);
  }

  return { value: parseScalar(rawValue, currentToken.lineNumber), nextIndex: tokenIndex + 1 };
}

function parseSequence(context, startIndex, sequenceIndent) {
  const { tokens, lineMap } = context;
  const items = [];
  lineMap.set(items, tokens[startIndex].lineNumber);
  let tokenIndex = startIndex;

  while (tokenIndex < tokens.length) {
    const token = tokens[tokenIndex];
    if (token.indent < sequenceIndent) break;
    if (token.indent > sequenceIndent) {
      throw new YamlSyntaxError(`Unexpected indentation (expected ${sequenceIndent} spaces)`, token.lineNumber);
    }
    if (!isSequenceItem(token.text)) break;

    const itemContent = token.text.slice(1).trim();

    if (!itemContent) {
      const nextToken = tokens[tokenIndex + 1];
      if (!nextToken || nextToken.indent <= sequenceIndent) {
        items.push(null);
        tokenIndex += 1;
      } else {
        const nested = parseNode(context, tokenIndex + 1, nextToken.indent);
        items.push(nested.value);
        tokenIndex = nested.nextIndex;
      }
      continue;
    }

    const keyValue = splitKeyValue(itemContent, token.lineNumber);
    if (keyValue) {
      const itemIndent = token.indent + 2;
      const itemMapping = {};
      const fieldLines = {};
      lineMap.set(itemMapping, { _self: token.lineNumber, fields: fieldLines });
      fieldLines[keyValue.key] = token.lineNumber;

      const resolved = resolveFieldValue(context, tokenIndex, keyValue.rawValue, itemIndent);
      itemMapping[keyValue.key] = resolved.value;
      tokenIndex = resolved.nextIndex;

      if (
        tokenIndex < tokens.length &&
        tokens[tokenIndex].indent >= itemIndent &&
        !isSequenceItem(tokens[tokenIndex].text)
      ) {
        if (tokens[tokenIndex].indent !== itemIndent) {
          throw new YamlSyntaxError(
            `Unexpected indentation (expected ${itemIndent} spaces)`,
            tokens[tokenIndex].lineNumber
          );
        }
        const remainingFields = parseMapping(context, tokenIndex, itemIndent, itemMapping, fieldLines);
        tokenIndex = remainingFields.nextIndex;
      }

      items.push(itemMapping);
      continue;
    }

    items.push(parseScalar(itemContent, token.lineNumber));
    tokenIndex += 1;
  }

  return { value: items, nextIndex: tokenIndex };
}

function parseMapping(context, startIndex, mappingIndent, targetMapping = {}, fieldLines = {}) {
  const { tokens, lineMap } = context;
  if (!lineMap.has(targetMapping)) {
    lineMap.set(targetMapping, { _self: tokens[startIndex].lineNumber, fields: fieldLines });
  }
  let tokenIndex = startIndex;

  while (tokenIndex < tokens.length) {
    const token = tokens[tokenIndex];
    if (token.indent < mappingIndent) break;
    if (token.indent > mappingIndent) {
      throw new YamlSyntaxError(`Unexpected indentation (expected ${mappingIndent} spaces)`, token.lineNumber);
    }
    if (isSequenceItem(token.text)) break;

    const keyValue = splitKeyValue(token.text, token.lineNumber);
    if (!keyValue) {
      throw new YamlSyntaxError(`Invalid YAML mapping "${token.text}"`, token.lineNumber);
    }

    if (Object.prototype.hasOwnProperty.call(targetMapping, keyValue.key)) {
      throw new YamlSyntaxError(`Duplicate mapping key "${keyValue.key}"`, token.lineNumber);
    }

    fieldLines[keyValue.key] = token.lineNumber;
    const resolved = resolveFieldValue(context, tokenIndex, keyValue.rawValue, mappingIndent);
    targetMapping[keyValue.key] = resolved.value;
    tokenIndex = resolved.nextIndex;
  }

  return { value: targetMapping, nextIndex: tokenIndex };
}

function parseNode(context, startIndex, indent) {
  const token = context.tokens[startIndex];
  if (isSequenceItem(token.text)) {
    return parseSequence(context, startIndex, indent);
  }
  return parseMapping(context, startIndex, indent);
}

/**
 * Parses YAML text and returns both the parsed value and a WeakMap of 1-based line numbers.
 */
function parseYamlWithLines(yamlContent) {
  const context = tokenizeLines(yamlContent);
  context.lineMap = new WeakMap();
  if (context.tokens.length === 0) {
    return { value: {}, lineMap: context.lineMap };
  }

  const parsed = parseNode(context, 0, context.tokens[0].indent);
  if (parsed.nextIndex < context.tokens.length) {
    const trailing = context.tokens[parsed.nextIndex];
    throw new YamlSyntaxError(`Unexpected content "${trailing.text}"`, trailing.lineNumber);
  }

  return { value: parsed.value, lineMap: context.lineMap };
}

function getLine(lineMap, obj, field) {
  const meta = obj && typeof obj === "object" ? lineMap.get(obj) : undefined;
  if (!meta) return 1;
  if (typeof meta === "number") return meta;
  if (field && meta.fields && meta.fields[field]) return meta.fields[field];
  return meta._self || 1;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function loadSettingsConstraints(settingsFile, errors) {
  const constraints = {
    allowedKinds: null,
    allowedTypes: null,
    allowedModules: null,
  };

  if (!fs.existsSync(settingsFile)) {
    return constraints;
  }

  try {
    const content = fs.readFileSync(settingsFile, "utf8");
    const { value: settings } = parseYamlWithLines(content);
    if (!isPlainObject(settings)) {
      errors.push({ file: settingsFile, line: 1, message: "Settings file root must be a YAML mapping/object." });
      return constraints;
    }

    if (isPlainObject(settings.kinds)) {
      constraints.allowedKinds = new Set(Object.keys(settings.kinds));
    }

    if (Array.isArray(settings.filters)) {
      const typeFilter = settings.filters.find((filter) => isPlainObject(filter) && filter.id === "type");
      if (typeFilter && Array.isArray(typeFilter.options)) {
        const typeIds = typeFilter.options.map((opt) => opt && opt.id).filter(isNonEmptyString);
        if (typeIds.length > 0) {
          constraints.allowedTypes = new Set(typeIds);
        }
      }

      const moduleFilter = settings.filters.find((filter) => isPlainObject(filter) && filter.id === "module");
      if (moduleFilter && Array.isArray(moduleFilter.options)) {
        const moduleIds = moduleFilter.options.map((opt) => opt && opt.id).filter(isNonEmptyString);
        if (moduleIds.length > 0) {
          constraints.allowedModules = new Set(moduleIds);
        }
      }
    }
  } catch (error) {
    errors.push({
      file: settingsFile,
      line: error.line || 1,
      message: `Invalid YAML in settings file: ${error.message}`,
    });
  }

  return constraints;
}

function validateRelativeLinks(text, baseDir, dataFile, line, errors) {
  const linkPattern = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const match of text.matchAll(linkPattern)) {
    const url = match[1];
    if (/^(?:https?:|mailto:)/i.test(url) || url.startsWith("#")) {
      continue;
    }

    const pathOnly = url.split("#")[0].split("?")[0];
    if (!pathOnly) continue;

    const candidates = [
      pathOnly.startsWith("/") ? path.join(ROOT_DIR, "src/pages", pathOnly) : path.resolve(baseDir, pathOnly),
      path.resolve(ROOT_DIR, "src/pages/guides/getting-started", pathOnly),
      path.resolve(ROOT_DIR, "src/pages", pathOnly.replace(/^\/+/, "")),
    ];

    const exists = candidates.some((candidatePath) => fs.existsSync(candidatePath));
    if (!exists) {
      errors.push({
        file: dataFile,
        line,
        message: `Broken relative link "${url}" (target not found: ${path.relative(ROOT_DIR, candidates[0])}).`,
      });
    }
  }
}

function validateChangeItem(change, releaseLabel, changeIndex, dataFile, baseDir, lineMap, allowedTypes, allowedModules, errors) {
  const changeLine = getLine(lineMap, change);
  const label = `${releaseLabel} change[${changeIndex}]`;

  if (!isPlainObject(change)) {
    errors.push({ file: dataFile, line: changeLine, message: `${label}: must be a YAML object.` });
    return;
  }

  for (const key of Object.keys(change)) {
    if (!ALLOWED_CHANGE_KEYS.has(key)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, change, key),
        message: `${label}: unknown field "${key}". Allowed change fields: ${[...ALLOWED_CHANGE_KEYS].join(", ")}.`,
      });
    }
  }

  if (Object.prototype.hasOwnProperty.call(change, "type")) {
    if (!isNonEmptyString(change.type)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, change, "type"),
        message: `${label}: "type" field must be a non-empty string when provided.`,
      });
    } else if (allowedTypes && !allowedTypes.has(change.type)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, change, "type"),
        message: `${label}: invalid type "${change.type}". Allowed types: ${[...allowedTypes].join(", ")}.`,
      });
    }
  }

  if (!isNonEmptyString(change.text)) {
    errors.push({
      file: dataFile,
      line: getLine(lineMap, change, "text"),
      message: `${label}: missing or empty mandatory "text" field.`,
    });
  } else {
    validateRelativeLinks(change.text, baseDir, dataFile, getLine(lineMap, change, "text"), errors);
  }

  if (Object.prototype.hasOwnProperty.call(change, "list")) {
    if (!isNonEmptyString(change.list)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, change, "list"),
        message: `${label}: "list" must be a non-empty string when provided.`,
      });
    } else {
      validateRelativeLinks(change.list, baseDir, dataFile, getLine(lineMap, change, "list"), errors);
    }
  }

  if (Object.prototype.hasOwnProperty.call(change, "modules")) {
    const modulesLine = getLine(lineMap, change, "modules");
    if (!Array.isArray(change.modules) || change.modules.length === 0) {
      errors.push({
        file: dataFile,
        line: modulesLine,
        message: `${label}: "modules" must be a non-empty list of module IDs (or omit if unused).`,
      });
    } else {
      for (const moduleId of change.modules) {
        if (!isNonEmptyString(moduleId)) {
          errors.push({
            file: dataFile,
            line: modulesLine,
            message: `${label}: module entries must be non-empty strings.`,
          });
        } else if (allowedModules && !allowedModules.has(moduleId)) {
          errors.push({
            file: dataFile,
            line: modulesLine,
            message: `${label}: unknown module "${moduleId}". Allowed modules: ${[...allowedModules].join(", ")}.`,
          });
        }
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(change, "code") && !isNonEmptyString(change.code)) {
    errors.push({
      file: dataFile,
      line: getLine(lineMap, change, "code"),
      message: `${label}: "code" must be a non-empty string when provided.`,
    });
  }

  if (Object.prototype.hasOwnProperty.call(change, "language")) {
    const langLine = getLine(lineMap, change, "language");
    if (!isNonEmptyString(change.language)) {
      errors.push({
        file: dataFile,
        line: langLine,
        message: `${label}: "language" must be a non-empty string when provided.`,
      });
    } else if (!Object.prototype.hasOwnProperty.call(change, "code")) {
      errors.push({
        file: dataFile,
        line: langLine,
        message: `${label}: "language" is set without a corresponding "code" field.`,
      });
    }
  }

  if (Object.prototype.hasOwnProperty.call(change, "action")) {
    const actionLine = getLine(lineMap, change, "action");
    if (!isNonEmptyString(change.action)) {
      errors.push({
        file: dataFile,
        line: actionLine,
        message: `${label}: "action" must be a non-empty string when provided.`,
      });
    } else {
      validateRelativeLinks(change.action, baseDir, dataFile, actionLine, errors);
    }
  }

  if (Object.prototype.hasOwnProperty.call(change, "open") && typeof change.open !== "boolean") {
    errors.push({
      file: dataFile,
      line: getLine(lineMap, change, "open"),
      message: `${label}: "open" must be a boolean (true or false).`,
    });
  }
}

function validateChangelog(dataFile = DEFAULT_DATA_FILE, settingsFile = DEFAULT_SETTINGS_FILE) {
  const errors = [];

  if (!fs.existsSync(dataFile)) {
    errors.push({ file: dataFile, line: 1, message: `Changelog data file not found: ${path.relative(ROOT_DIR, dataFile)}` });
    return { errors, releaseCount: 0, changeCount: 0 };
  }

  const constraints = loadSettingsConstraints(settingsFile, errors);
  const rawYaml = fs.readFileSync(dataFile, "utf8");

  let data;
  let lineMap;
  try {
    ({ value: data, lineMap } = parseYamlWithLines(rawYaml));
  } catch (error) {
    errors.push({
      file: dataFile,
      line: error.line || 1,
      message: `YAML syntax error: ${error.message}`,
    });
    return { errors, releaseCount: 0, changeCount: 0 };
  }

  if (!isPlainObject(data)) {
    errors.push({ file: dataFile, line: 1, message: "Root of changelog-data.yaml must be a YAML mapping/object." });
    return { errors, releaseCount: 0, changeCount: 0 };
  }

  for (const key of Object.keys(data)) {
    if (!ALLOWED_TOP_KEYS.has(key)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, data, key),
        message: `Unknown top-level key "${key}". Allowed keys: ${[...ALLOWED_TOP_KEYS].join(", ")}.`,
      });
    }
  }

  let allowedModules = constraints.allowedModules;
  if (Object.prototype.hasOwnProperty.call(data, "modules")) {
    const modulesLine = getLine(lineMap, data, "modules");
    if (!isPlainObject(data.modules)) {
      errors.push({ file: dataFile, line: modulesLine, message: `"modules" must be a mapping of moduleId: "Label".` });
    } else {
      const dataModuleIds = new Set(Object.keys(data.modules));
      for (const [modId, modLabel] of Object.entries(data.modules)) {
        if (!isNonEmptyString(modId) || !isNonEmptyString(modLabel)) {
          errors.push({
            file: dataFile,
            line: getLine(lineMap, data.modules, modId),
            message: `Module "${modId}" must have a non-empty string label.`,
          });
        }
      }
      if (allowedModules) {
        for (const modId of dataModuleIds) {
          if (!allowedModules.has(modId)) {
            errors.push({
              file: dataFile,
              line: getLine(lineMap, data.modules, modId),
              message: `Module "${modId}" is not defined in changelog-settings.yaml filters.`,
            });
          }
        }
      } else {
        allowedModules = dataModuleIds;
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(data, "rssfeed")) {
    if (!isNonEmptyString(data.rssfeed) || !/^https?:\/\//i.test(data.rssfeed)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, data, "rssfeed"),
        message: `"rssfeed" must be a valid http(s) URL string.`,
      });
    }
  }

  if (!Array.isArray(data.releases) || data.releases.length === 0) {
    errors.push({
      file: dataFile,
      line: getLine(lineMap, data, "releases"),
      message: `"releases" is mandatory and must be a non-empty array.`,
    });
    return { errors, releaseCount: 0, changeCount: 0 };
  }

  const baseDir = path.dirname(dataFile);
  let previousDate = null;
  let changeCount = 0;

  for (let i = 0; i < data.releases.length; i += 1) {
    const release = data.releases[i];
    const releaseLine = getLine(lineMap, release);

    if (!isPlainObject(release)) {
      errors.push({ file: dataFile, line: releaseLine, message: `releases[${i}]: must be a YAML object.` });
      continue;
    }

    const releaseLabel = `release[${i}] (${release.version || release.date || "unknown"})`;

    for (const key of Object.keys(release)) {
      if (!ALLOWED_RELEASE_KEYS.has(key)) {
        errors.push({
          file: dataFile,
          line: getLine(lineMap, release, key),
          message: `${releaseLabel}: unknown field "${key}". Allowed release fields: ${[...ALLOWED_RELEASE_KEYS].join(", ")}.`,
        });
      }
    }

    if (Object.prototype.hasOwnProperty.call(release, "kind")) {
      if (!isNonEmptyString(release.kind)) {
        errors.push({
          file: dataFile,
          line: getLine(lineMap, release, "kind"),
          message: `${releaseLabel}: "kind" must be a non-empty string when provided.`,
        });
      } else if (constraints.allowedKinds && !constraints.allowedKinds.has(release.kind)) {
        errors.push({
          file: dataFile,
          line: getLine(lineMap, release, "kind"),
          message: `${releaseLabel}: invalid kind "${release.kind}". Allowed kinds: ${[...constraints.allowedKinds].join(", ")}.`,
        });
      }
    }

    if (!Object.prototype.hasOwnProperty.call(release, "version")) {
      errors.push({
        file: dataFile,
        line: releaseLine,
        message: `${releaseLabel}: missing mandatory "version" field.`,
      });
    } else if (!isNonEmptyString(release.version)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, release, "version"),
        message: `${releaseLabel}: "version" must be a non-empty string (e.g., 1.0.0).`,
      });
    }

    const dateLine = getLine(lineMap, release, "date");
    if (!Object.prototype.hasOwnProperty.call(release, "date")) {
      errors.push({
        file: dataFile,
        line: releaseLine,
        message: `${releaseLabel}: missing mandatory "date" field (YYYY-MM-DD).`,
      });
    } else if (!isValidIsoDate(release.date)) {
      errors.push({
        file: dataFile,
        line: dateLine,
        message: `${releaseLabel}: invalid date "${release.date}". Expected valid ISO date YYYY-MM-DD.`,
      });
    } else {
      if (previousDate && release.date > previousDate) {
        errors.push({
          file: dataFile,
          line: dateLine,
          message: `${releaseLabel}: releases must be ordered newest-first (${release.date} appears after ${previousDate}).`,
        });
      }
      previousDate = release.date;
    }

    if (Object.prototype.hasOwnProperty.call(release, "title") && !isNonEmptyString(release.title)) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, release, "title"),
        message: `${releaseLabel}: "title" must be a non-empty string when provided.`,
      });
    }

    if (Object.prototype.hasOwnProperty.call(release, "summary")) {
      const summaryLine = getLine(lineMap, release, "summary");
      if (!isNonEmptyString(release.summary)) {
        errors.push({
          file: dataFile,
          line: summaryLine,
          message: `${releaseLabel}: "summary" must be a non-empty string when provided.`,
        });
      } else {
        validateRelativeLinks(release.summary, baseDir, dataFile, summaryLine, errors);
      }
    }

    if (Object.prototype.hasOwnProperty.call(release, "breaking") && typeof release.breaking !== "boolean") {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, release, "breaking"),
        message: `${releaseLabel}: "breaking" must be a boolean (true or false).`,
      });
    }

    const hasChanges = Object.prototype.hasOwnProperty.call(release, "changes");
    const hasSummary = isNonEmptyString(release.summary);
    if (!hasChanges) {
      if (release.kind !== "maintenance" && !hasSummary) {
        errors.push({
          file: dataFile,
          line: releaseLine,
          message: `${releaseLabel}: missing mandatory "changes" list.`,
        });
      }
    } else if (!Array.isArray(release.changes) || release.changes.length === 0) {
      errors.push({
        file: dataFile,
        line: getLine(lineMap, release, "changes"),
        message: `${releaseLabel}: "changes" must be a non-empty list.`,
      });
    } else {
      for (let j = 0; j < release.changes.length; j += 1) {
        changeCount += 1;
        validateChangeItem(
          release.changes[j],
          releaseLabel,
          j,
          dataFile,
          baseDir,
          lineMap,
          constraints.allowedTypes,
          allowedModules,
          errors
        );
      }
    }
  }

  return { errors, releaseCount: data.releases.length, changeCount };
}

function formatErrorLine(err) {
  const relFile = path.relative(ROOT_DIR, err.file).replace(/\\/g, "/");
  return `${relFile}:${err.line}: ${err.message}`;
}

function writeGitHubOutputs(result, dataFile) {
  if (process.env.GITHUB_ACTIONS === "true") {
    for (const err of result.errors) {
      const relFile = path.relative(ROOT_DIR, err.file).replace(/\\/g, "/");
      console.log(`::error file=${relFile},line=${err.line}::${err.message}`);
    }
  }

  if (process.env.GITHUB_STEP_SUMMARY) {
    const relData = path.relative(ROOT_DIR, dataFile).replace(/\\/g, "/");
    const lines = [
      "### Changelog Data Validation",
      "",
      result.errors.length === 0
        ? `✅ \`${relData}\` is valid (${result.releaseCount} releases, ${result.changeCount} changes checked).`
        : `❌ Found **${result.errors.length}** validation error(s) in \`${relData}\`:`,
    ];

    if (result.errors.length > 0) {
      lines.push("", ...result.errors.map((err) => `- \`${formatErrorLine(err)}\``));
    }

    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`, "utf8");
  }
}

function main() {
  const customDataArg = process.argv[2];
  const dataFile = customDataArg ? path.resolve(process.cwd(), customDataArg) : DEFAULT_DATA_FILE;
  const result = validateChangelog(dataFile, DEFAULT_SETTINGS_FILE);

  writeGitHubOutputs(result, dataFile);

  if (result.errors.length > 0) {
    console.error(`Changelog validation failed with ${result.errors.length} error(s):`);
    for (const err of result.errors) {
      console.error(`  - ${formatErrorLine(err)}`);
    }
    process.exit(1);
  }

  console.log(
    `Changelog validation passed: ${path.relative(ROOT_DIR, dataFile).replace(/\\/g, "/")} (${result.releaseCount} releases, ${result.changeCount} changes).`
  );
}

if (require.main === module) {
  main();
}

module.exports = {
  parseYamlWithLines,
  validateChangelog,
};
