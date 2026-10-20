import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import { PageContentSanitizer } from '@/core/personalization/page/application/services/page-content-sanitizer.service';
import { Content } from '@/core/personalization/page/application/services/page-content.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import sanitizeHtml from 'sanitize-html';

type JsonObject = Record<string, unknown>;

const MAX_COMPONENT_DEPTH = 100;

const BLOCKED_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'base',
  'link',
  'meta',
  'noscript',
  'template',
  // SVG animation elements can rewrite an `href` into a `javascript:` URL.
  'animate',
  'set',
]);

// Matched by `type` only: GrapesJS' `link` type is an anchor, not `<link>`.
const BLOCKED_TYPES = new Set(['script', 'iframe']);

const SCRIPT_PROPS = ['script', 'script-props', 'script-export'];

const URL_PROPS = ['src', 'href'];

// GrapesJS interpolates the tag and attribute names into the exported HTML
// without escaping them, so anything outside a plain name is an injection.
const TAG_NAME = /^[a-z][a-z0-9-]*$/i;
const ATTRIBUTE_NAME = /^[a-z_][a-z0-9_:.-]*$/i;

const BLOCKED_ATTRIBUTES = new Set(['srcdoc', 'formaction']);

const NAVIGATION_URL_ATTRIBUTES = new Set([
  'href',
  'xlink:href',
  'action',
  'data',
]);
const RESOURCE_URL_ATTRIBUTES = new Set(['src', 'poster', 'background']);

const SAFE_URL_SCHEMES = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const URL_SCHEME = /^[a-z][a-z0-9+.-]*:/;
// Browsers skip whitespace and control characters while reading a scheme,
// so `java\tscript:` still runs.
const IGNORED_URL_CHARS = /[\u0000- \u007f-\u009f]/g;

const ALLOWED_AT_RULES = new Set([
  '',
  'media',
  'keyframes',
  'font-face',
  'supports',
  'container',
]);

const CSS_STRUCTURE_CHARS = /[<{};]/;
const CSS_VALUE_BREAKOUT_CHARS = /[<{}]/;
const BLOCKED_CSS_PROPERTIES = new Set(['behavior', '-moz-binding']);
const CSS_COMMENT = /\/\*[\s\S]*?\*\//g;
const CSS_URL = /url\(\s*(['"]?)(.*?)\1\s*\)/gi;
const CSS_EXPRESSION = /expression\s*\(/i;
const CSS_SCRIPTING_PROPERTY = /\b(?:behavior|-moz-binding)\s*:/i;
const AT_IMPORT = /@import\b[^;]*;?/gi;
const SCRIPTING_DECLARATION = /\b(?:behavior|-moz-binding)\s*:[^;}]*/gi;
const EXPRESSION_DECLARATION = /expression\s*\([^;}]*/gi;
const STYLE_CLOSE = /<\s*\/\s*style/gi;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// `data:` is only accepted for resources the browser renders as an image,
// where an embedded SVG cannot run scripts; never for navigation.
const isSafeUrl = (value: unknown, allowImageData: boolean): boolean => {
  if (typeof value !== 'string') {
    return false;
  }

  const url = value.replace(IGNORED_URL_CHARS, '').toLowerCase();
  const scheme = url.match(URL_SCHEME)?.[0];

  if (!scheme) {
    return true;
  }

  if (scheme === 'data:') {
    return allowImageData && url.startsWith('data:image/');
  }

  return SAFE_URL_SCHEMES.has(scheme);
};

const sanitizeCssText = (css: string): string =>
  css
    .replace(CSS_COMMENT, '')
    .replace(AT_IMPORT, '')
    .replace(SCRIPTING_DECLARATION, '')
    .replace(EXPRESSION_DECLARATION, '')
    .replace(CSS_URL, (match: string, _quote: string, url: string) =>
      isSafeUrl(url, true) ? match : 'none',
    )
    .replace(STYLE_CLOSE, '');

const sanitizeHtmlFragment = (html: string): string =>
  sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedAttributes: {
      '*': ['class', 'id', 'style', 'title', 'data-*', 'aria-*'],
      a: ['href', 'target', 'rel', 'name'],
      img: ['src', 'alt', 'width', 'height'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
    transformTags: {
      '*': (tagName, attribs) => ({
        tagName,
        attribs: attribs.style
          ? { ...attribs, style: sanitizeCssText(attribs.style) }
          : attribs,
      }),
    },
  });

export class GrapesJsPageContentSanitizer implements PageContentSanitizer {
  sanitize(content: Content): Content {
    const sanitized: Content = { ...content };

    if ('pages' in content) {
      sanitized.pages = Array.isArray(content.pages)
        ? content.pages.filter(isObject).map((page) => this.sanitizePage(page))
        : [];
    }

    if ('symbols' in content) {
      sanitized.symbols = this.sanitizeComponentList(content.symbols, 0) ?? [];
    }

    if ('styles' in content) {
      sanitized.styles = this.sanitizeStyles(content.styles);
    }

    if ('assets' in content) {
      sanitized.assets = Array.isArray(content.assets)
        ? content.assets.filter((asset) => this.isSafeAsset(asset))
        : [];
    }

    return sanitized;
  }

  private sanitizePage(page: JsonObject): JsonObject {
    if (!('frames' in page)) {
      return page;
    }

    const frames = Array.isArray(page.frames)
      ? page.frames.filter(isObject).map((frame) => {
          const sanitizedFrame: JsonObject = { ...frame };
          const component = this.sanitizeComponentValue(frame.component, 0);

          if (component === null) {
            delete sanitizedFrame.component;
          } else {
            sanitizedFrame.component = component;
          }

          return sanitizedFrame;
        })
      : [];

    return { ...page, frames };
  }

  private sanitizeComponentValue(
    value: unknown,
    depth: number,
  ): JsonObject | string | null {
    if (typeof value === 'string') {
      return sanitizeHtmlFragment(value);
    }

    return this.sanitizeComponent(value, depth);
  }

  private sanitizeComponentList(
    value: unknown,
    depth: number,
  ): JsonObject[] | string | null {
    if (typeof value === 'string') {
      return sanitizeHtmlFragment(value);
    }

    if (!Array.isArray(value)) {
      return null;
    }

    return value
      .map((child) => this.sanitizeComponent(child, depth))
      .filter((child): child is JsonObject => child !== null);
  }

  private sanitizeComponent(
    component: unknown,
    depth: number,
  ): JsonObject | null {
    if (depth > MAX_COMPONENT_DEPTH) {
      throw new BadRequestError(PageErrorCodeApp.INVALID_CONTENT);
    }

    if (!isObject(component) || this.isBlockedComponent(component)) {
      return null;
    }

    const sanitized: JsonObject = { ...component };

    SCRIPT_PROPS.forEach((prop) => delete sanitized[prop]);

    URL_PROPS.forEach((prop) => {
      if (prop in sanitized && !isSafeUrl(sanitized[prop], prop === 'src')) {
        delete sanitized[prop];
      }
    });

    if ('attributes' in sanitized) {
      sanitized.attributes = isObject(sanitized.attributes)
        ? this.sanitizeAttributes(sanitized.attributes)
        : {};
    }

    // Text nodes are escaped by GrapesJS on export; any other component's
    // `content` is inserted as raw HTML.
    if (sanitized.type !== 'textnode' && 'content' in sanitized) {
      if (typeof sanitized.content === 'string') {
        sanitized.content = sanitizeHtmlFragment(sanitized.content);
      } else {
        delete sanitized.content;
      }
    }

    if ('components' in sanitized) {
      const components = this.sanitizeComponentList(
        sanitized.components,
        depth + 1,
      );

      if (components === null) {
        delete sanitized.components;
      } else {
        sanitized.components = components;
      }
    }

    for (const prop of ['head', 'docEl']) {
      if (prop in sanitized) {
        const child = this.sanitizeComponent(sanitized[prop], depth + 1);

        if (child === null) {
          delete sanitized[prop];
        } else {
          sanitized[prop] = child;
        }
      }
    }

    return sanitized;
  }

  private isBlockedComponent(component: JsonObject): boolean {
    const { tagName, type } = component;

    if (tagName !== undefined && tagName !== '') {
      if (typeof tagName !== 'string' || !TAG_NAME.test(tagName)) {
        return true;
      }

      if (BLOCKED_TAGS.has(tagName.toLowerCase())) {
        return true;
      }
    }

    return typeof type === 'string' && BLOCKED_TYPES.has(type.toLowerCase());
  }

  private sanitizeAttributes(attributes: JsonObject): JsonObject {
    const sanitized: JsonObject = {};

    for (const [name, value] of Object.entries(attributes)) {
      const key = name.toLowerCase();

      if (
        !ATTRIBUTE_NAME.test(name) ||
        key.startsWith('on') ||
        BLOCKED_ATTRIBUTES.has(key)
      ) {
        continue;
      }

      if (NAVIGATION_URL_ATTRIBUTES.has(key) && !isSafeUrl(value, false)) {
        continue;
      }

      if (RESOURCE_URL_ATTRIBUTES.has(key) && !isSafeUrl(value, true)) {
        continue;
      }

      sanitized[name] =
        key === 'style' && typeof value === 'string'
          ? sanitizeCssText(value)
          : value;
    }

    return sanitized;
  }

  private sanitizeStyles(styles: unknown): unknown {
    if (typeof styles === 'string') {
      return sanitizeCssText(styles);
    }

    if (!Array.isArray(styles)) {
      return [];
    }

    return styles
      .map((rule) => this.sanitizeStyleRule(rule))
      .filter((rule): rule is JsonObject => rule !== null);
  }

  private sanitizeStyleRule(rule: unknown): JsonObject | null {
    if (!isObject(rule)) {
      return null;
    }

    const atRuleType = rule.atRuleType ?? '';

    if (
      typeof atRuleType !== 'string' ||
      !ALLOWED_AT_RULES.has(atRuleType.toLowerCase())
    ) {
      return null;
    }

    const selectorNames = Array.isArray(rule.selectors)
      ? rule.selectors.map((selector) =>
          isObject(selector) ? selector.name : selector,
        )
      : [];

    const textFields = [
      rule.selectorsAdd,
      rule.mediaText,
      rule.state,
      ...selectorNames,
    ];

    const breaksOutOfRule = textFields.some(
      (field) => typeof field === 'string' && CSS_STRUCTURE_CHARS.test(field),
    );

    if (breaksOutOfRule) {
      return null;
    }

    if (!('style' in rule)) {
      return rule;
    }

    return { ...rule, style: this.sanitizeDeclarations(rule.style) };
  }

  private sanitizeDeclarations(style: unknown): JsonObject {
    if (!isObject(style)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(style).filter(([property, value]) =>
        this.isSafeDeclaration(property, value),
      ),
    );
  }

  private isSafeDeclaration(property: string, value: unknown): boolean {
    if (
      CSS_STRUCTURE_CHARS.test(property) ||
      BLOCKED_CSS_PROPERTIES.has(property.trim().toLowerCase())
    ) {
      return false;
    }

    if (typeof value === 'number') {
      return true;
    }

    if (typeof value !== 'string') {
      return false;
    }

    const normalized = value.replace(CSS_COMMENT, '');

    if (
      CSS_VALUE_BREAKOUT_CHARS.test(normalized) ||
      CSS_EXPRESSION.test(normalized) ||
      CSS_SCRIPTING_PROPERTY.test(normalized)
    ) {
      return false;
    }

    return [...normalized.matchAll(CSS_URL)].every(([, , url]) =>
      isSafeUrl(url, true),
    );
  }

  private isSafeAsset(asset: unknown): boolean {
    if (typeof asset === 'string') {
      return isSafeUrl(asset, true);
    }

    if (!isObject(asset)) {
      return false;
    }

    return !('src' in asset) || isSafeUrl(asset.src, true);
  }
}
