import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import { Content } from '@/core/personalization/page/application/services/page-content.service';
import { GrapesJsPageContentSanitizer } from '@/core/personalization/page/infra/services/page-content-sanitizer/grapesjs/grapesjs-page-content-sanitizer.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';

describe('GrapesJsPageContentSanitizer unit tests', () => {
  let sut: GrapesJsPageContentSanitizer;

  const makeContent = (
    components: unknown[],
    extra: Content = {},
  ): Content => ({
    dataSources: [],
    assets: [],
    styles: [],
    pages: [
      {
        id: 'page-id',
        type: 'main',
        frames: [
          {
            id: 'frame-id',
            component: {
              type: 'wrapper',
              head: { type: 'head' },
              docEl: { tagName: 'html' },
              components,
            },
          },
        ],
      },
    ],
    symbols: [],
    ...extra,
  });

  const wrapperOf = (content: Content) =>
    (content.pages as any)[0].frames[0].component;

  beforeEach(() => {
    sut = new GrapesJsPageContentSanitizer();
  });

  it('should keep legitimate editor content untouched', () => {
    const content = makeContent(
      [
        {
          tagName: 'section',
          classes: ['contact-hero'],
          attributes: { id: 'hero', 'data-type-role': 'accordion' },
          components: [
            {
              type: 'heading',
              tagName: 'h1',
              components: [
                { type: 'textnode', content: 'Fale <b>conosco</b>' },
              ],
            },
            {
              type: 'svg',
              attributes: {
                xmlns: 'http://www.w3.org/2000/svg',
                viewBox: '0 0 24 24',
              },
              components: [
                {
                  type: 'svg-in',
                  tagName: 'path',
                  attributes: { d: 'M2 3h4' },
                },
              ],
            },
            {
              type: 'link',
              attributes: { href: 'https://nway.com.br', target: '_blank' },
              components: [{ type: 'textnode', content: 'Site' }],
            },
            { type: 'link', attributes: { href: '#contato' } },
            { type: 'link', attributes: { href: 'mailto:loja@nway.com.br' } },
            { type: 'image', src: 'https://cdn.nway.com.br/logo.png' },
            {
              type: 'image',
              attributes: { src: 'data:image/svg+xml;base64,PHN2Zz4=' },
            },
          ],
        },
      ],
      {
        assets: [{ type: 'image', src: 'https://cdn.nway.com.br/banner.png' }],
        styles: [
          {
            selectors: ['contact-hero'],
            style: {
              background: "url('https://cdn.nway.com.br/bg.png') #0f172a",
              'font-family': 'Arial, Helvetica, sans-serif',
              'z-index': 2,
            },
          },
          {
            selectors: [],
            selectorsAdd: '.contact-hero > h1',
            style: { 'font-size': '2.5rem !important' },
          },
          {
            selectors: ['contact-hero'],
            mediaText: '(max-width: 768px)',
            atRuleType: 'media',
            style: { padding: '24px' },
          },
        ],
      },
    );

    expect(sut.sanitize(content)).toStrictEqual(content);
  });

  it('should remove blocked components and keep their siblings', () => {
    const content = makeContent([
      { type: 'text', components: [{ type: 'textnode', content: 'Olá' }] },
      { tagName: 'script', components: [{ type: 'textnode', content: 'x()' }] },
      {
        tagName: 'div',
        components: [
          { tagName: 'iframe', attributes: { src: 'https://evil.com' } },
          { tagName: 'SCRIPT' },
          { type: 'script' },
        ],
      },
    ]);

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components).toStrictEqual([
      { type: 'text', components: [{ type: 'textnode', content: 'Olá' }] },
      { tagName: 'div', components: [] },
    ]);
  });

  it('should remove components whose tag name would inject markup', () => {
    const content = makeContent([
      { tagName: 'img src=x onerror=alert(1)' },
      { tagName: 'p' },
    ]);

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components).toStrictEqual([{ tagName: 'p' }]);
  });

  it('should remove blocked tags from the document head', () => {
    const content = makeContent([]);
    wrapperOf(content).head = {
      type: 'head',
      components: [
        { tagName: 'meta' },
        { tagName: 'link' },
        { tagName: 'title' },
      ],
    };

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.head.components).toStrictEqual([{ tagName: 'title' }]);
  });

  it('should strip event handlers and invalid attribute names', () => {
    const content = makeContent([
      {
        type: 'image',
        attributes: {
          src: 'https://cdn.nway.com.br/a.png',
          onerror: 'alert(1)',
          OnClick: 'alert(2)',
          srcdoc: '<script>alert(3)</script>',
          'x onload': 'alert(4)',
          alt: 'Logo',
        },
      },
    ]);

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components[0].attributes).toStrictEqual({
      src: 'https://cdn.nway.com.br/a.png',
      alt: 'Logo',
    });
  });

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    'java\tscript:alert(1)',
    ' \u0001javascript:alert(1)',
    'vbscript:msgbox(1)',
    'data:text/html,<script>alert(1)</script>',
    'data:image/svg+xml;base64,PHN2Zz4=',
  ])('should remove the unsafe navigation url %p', (href) => {
    const content = makeContent([
      { type: 'link', href, attributes: { href, 'xlink:href': href } },
    ]);

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components[0]).toStrictEqual({
      type: 'link',
      attributes: {},
    });
  });

  it('should remove an unsafe image source but keep image data urls', () => {
    const content = makeContent([
      { type: 'image', src: 'javascript:alert(1)' },
      { type: 'image', src: 'data:image/png;base64,iVBORw0KGgo=' },
    ]);

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components).toStrictEqual([
      { type: 'image' },
      { type: 'image', src: 'data:image/png;base64,iVBORw0KGgo=' },
    ]);
  });

  it('should remove GrapesJS script props', () => {
    const content = makeContent([
      {
        tagName: 'div',
        script: 'function () { alert(1) }',
        'script-props': ['foo'],
        'script-export': 'alert(1)',
      },
    ]);

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components[0]).toStrictEqual({ tagName: 'div' });
  });

  it('should sanitize raw html content but leave text nodes alone', () => {
    const content = makeContent([
      {
        type: 'text',
        content:
          '<strong>Oi</strong><img src="x" onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">a</a><a href="https://nway.com.br">b</a>',
      },
      { type: 'textnode', content: '<img src=x onerror=alert(1)>' },
    ]);

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components[0].content).toBe(
      '<strong>Oi</strong><img src="x" /><a>a</a><a href="https://nway.com.br">b</a>',
    );
    expect(wrapper.components[1].content).toBe('<img src=x onerror=alert(1)>');
  });

  it('should sanitize components given as an html string', () => {
    const content = makeContent([]);
    wrapperOf(content).components = '<p>Oi</p><script>alert(1)</script>';

    const wrapper = wrapperOf(sut.sanitize(content));

    expect(wrapper.components).toBe('<p>Oi</p>');
  });

  it('should drop style rules that import or break out of the stylesheet', () => {
    const content = makeContent([], {
      styles: [
        { atRuleType: 'import', mediaText: 'url(https://evil.com/x.css)' },
        {
          selectors: [],
          selectorsAdd: '.a</style><script>alert(1)',
          style: {},
        },
        { selectors: ['a{}b'], style: {} },
        {
          selectors: [],
          mediaText: '(min-width: 1px){.x',
          atRuleType: 'media',
        },
        { selectors: ['ok'], style: { color: 'red' } },
      ],
    });

    expect(sut.sanitize(content).styles).toStrictEqual([
      { selectors: ['ok'], style: { color: 'red' } },
    ]);
  });

  it('should drop unsafe style declarations and keep the rest', () => {
    const content = makeContent([], {
      styles: [
        {
          selectors: ['hero'],
          style: {
            color: 'red',
            width: 'expression(alert(1))',
            behavior: 'url(x.htc)',
            '-moz-binding': 'url(x.xml#xss)',
            background: 'url("javascript:alert(1)")',
            'font-size': '12px;}</style><script>alert(1)</script>',
            'margin;}x': '0',
          },
        },
      ],
    });

    expect(sut.sanitize(content).styles).toStrictEqual([
      { selectors: ['hero'], style: { color: 'red' } },
    ]);
  });

  it('should sanitize inline style attributes and css given as a string', () => {
    const content = makeContent(
      [
        {
          tagName: 'div',
          attributes: {
            style: 'color: red; background: url("javascript:alert(1)")',
          },
        },
      ],
      {
        styles:
          '@import url(https://evil.com/x.css); .a { behavior: url(x.htc); color: red } </style><script>',
      },
    );

    const sanitized = sut.sanitize(content);

    expect(wrapperOf(sanitized).components[0].attributes.style).toBe(
      'color: red; background: none',
    );
    expect(sanitized.styles).toBe(' .a { ; color: red } ><script>');
  });

  it('should drop assets with an unsafe source', () => {
    const content = makeContent([], {
      assets: [
        { type: 'image', src: 'javascript:alert(1)' },
        { type: 'image', src: 'https://cdn.nway.com.br/a.png' },
        'data:text/html,<script>alert(1)</script>',
      ],
    });

    expect(sut.sanitize(content).assets).toStrictEqual([
      { type: 'image', src: 'https://cdn.nway.com.br/a.png' },
    ]);
  });

  it('should not mutate the given content', () => {
    const content = makeContent([
      { tagName: 'div', attributes: { onclick: 'alert(1)' } },
    ]);
    const snapshot = JSON.parse(JSON.stringify(content));

    sut.sanitize(content);

    expect(content).toStrictEqual(snapshot);
  });

  it('should reject components nested deeper than the limit', () => {
    let component: Record<string, unknown> = { tagName: 'div' };

    for (let i = 0; i < 150; i++) {
      component = { tagName: 'div', components: [component] };
    }

    expect(() => sut.sanitize(makeContent([component]))).toThrow(
      new BadRequestError(PageErrorCodeApp.INVALID_CONTENT),
    );
  });
});
