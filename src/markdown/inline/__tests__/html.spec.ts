import {parse} from './setup';
import {toHast} from '../toHast';
import {toText} from '../toText';

describe('HTML', () => {
  it('parses comments within text without interpreting their contents', () => {
    const source = 'before <!-- *hidden* <b>&amp;</b> --> after <!----><!--next-->';
    const ast = parse(source);
    expect(ast).toMatchObject([
      {type: 'text', value: 'before '},
      {type: 'comment', value: ' *hidden* <b>&amp;</b> '},
      {type: 'text', value: ' after '},
      {type: 'comment', value: ''},
      {type: 'comment', value: 'next'},
    ]);
    expect(toText(ast)).toBe(source);
    expect(ast.map(toHast)).toMatchObject(ast);
  });

  it('does not parse comments inside inline code or en-dash delimiters as comments', () => {
    expect(parse('`<!-- hidden -->`')).toMatchObject([{type: 'inlineCode', value: '<!-- hidden -->'}]);
    expect(parse('<!– comment –>')).toMatchObject([{type: 'text', value: '<!– comment –>'}]);
  });

  it('ignores formatting delimiters inside comments', () => {
    expect(parse('**before<!-- hidden**secret -->after**')).toMatchObject([
      {
        type: 'strong',
        children: [
          {type: 'text', value: 'before'},
          {type: 'comment', value: ' hidden**secret '},
          {type: 'text', value: 'after'},
        ],
      },
    ]);
    expect(parse('*before<!-- hidden*secret -->after*')).toMatchObject([
      {
        type: 'emphasis',
        children: [
          {type: 'text', value: 'before'},
          {type: 'comment', value: ' hidden*secret '},
          {type: 'text', value: 'after'},
        ],
      },
    ]);
  });

  it('the <b> tag in text', () => {
    const ast = parse('Hello <b>world</b>!');
    expect(ast).toMatchObject([
      {
        type: 'text',
        value: 'Hello ',
      },
      {
        type: 'element',
        tagName: 'b',
        properties: {},
        children: [
          {
            type: 'text',
            value: 'world',
          },
        ],
      },
      {
        type: 'text',
        value: '!',
      },
    ]);
  });

  it('nested inline tags', () => {
    const ast = parse('<em>Hello <b>world</b></em>!');
    expect(ast).toMatchObject([
      {
        type: 'element',
        tagName: 'em',
        properties: {},
        children: [
          {
            type: 'text',
            value: 'Hello ',
          },
          {
            type: 'element',
            tagName: 'b',
            properties: {},
            children: [
              {
                type: 'text',
                value: 'world',
              },
            ],
          },
        ],
      },
      {
        type: 'text',
        value: '!',
      },
    ]);
  });

  it('can element attributes', () => {
    const ast = parse('<em>Hello</em> <a href="https://example.com">link</a>!');
    expect(ast).toMatchObject([
      {
        type: 'element',
        tagName: 'em',
        properties: {},
        children: [
          {
            type: 'text',
            value: 'Hello',
          },
        ],
      },
      {
        type: 'text',
        value: ' ',
      },
      {
        type: 'element',
        tagName: 'a',
        properties: {
          href: 'https://example.com',
        },
        children: [
          {
            type: 'text',
            value: 'link',
          },
        ],
      },
      {
        type: 'text',
        value: '!',
      },
    ]);
  });
});
