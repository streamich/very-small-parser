import {parse} from './setup';
import {toHast} from '../toHast';
import {toText} from '../toText';

describe('HTML', () => {
  it('parses multiline block comments and continues with subsequent Markdown', () => {
    const source = '<!-- first\n\n**hidden** <b>x</b> -->\n\n# heading';
    const ast = parse(source);
    expect(ast).toMatchObject([
      {type: 'comment', value: ' first\n\n**hidden** <b>x</b> '},
      {type: 'heading', depth: 1, children: [{type: 'text', value: 'heading'}]},
    ]);
    expect(toHast(ast)).toMatchObject({
      type: 'root',
      children: [
        {type: 'comment', value: ' first\n\n**hidden** <b>x</b> '},
        {type: 'element', tagName: 'h1'},
      ],
    });
    expect(toText(ast)).toBe(source);
  });

  it('does not parse Markdown-looking lines inside comments as blocks', () => {
    const source = '<!-- note\n---\n-->';
    expect(parse(source)).toMatchObject([{type: 'comment', value: ' note\n---\n'}]);
  });

  it('stops paragraphs before a comment-opening line', () => {
    const source = 'before\n<!-- hidden\n\n# secret\n-->';
    expect(parse(source)).toMatchObject([
      {type: 'paragraph', children: [{type: 'text', value: 'before'}]},
      {type: 'comment', value: ' hidden\n\n# secret\n'},
    ]);
  });

  it('parses comments in paragraphs and headings', () => {
    expect(parse('before <!-- hidden --> after\n\n# title <!-- note -->')).toMatchObject([
      {
        type: 'paragraph',
        children: [
          {type: 'text', value: 'before '},
          {type: 'comment', value: ' hidden '},
          {type: 'text', value: ' after'},
        ],
      },
      {
        type: 'heading',
        children: [
          {type: 'text', value: 'title '},
          {type: 'comment', value: ' note '},
        ],
      },
    ]);
  });

  it('parses multiline inline comments and leaves fenced code unchanged', () => {
    expect(parse('before <!-- first\nsecond --> after\n\n```\n<!-- literal -->\n```')).toMatchObject([
      {
        type: 'paragraph',
        children: [
          {type: 'text', value: 'before '},
          {type: 'comment', value: ' first\nsecond '},
          {type: 'text', value: ' after'},
        ],
      },
      {type: 'code', value: '<!-- literal -->'},
    ]);
  });

  it('can parse basic paragraph tag', () => {
    const ast = parse('<p>text</p>');
    expect(ast).toMatchObject([
      {
        type: 'element',
        tagName: 'p',
        properties: {},
        children: [
          {
            type: 'text',
            value: 'text',
          },
        ],
      },
    ]);
  });

  it('can parse centered image in the middle of document', () => {
    const ast = parse('hello\n\n<center><img src="image.png" alt="image" /></center>\n\nworld');
    expect(ast).toMatchObject([
      {
        type: 'paragraph',
        children: [
          {
            type: 'text',
            value: 'hello',
          },
        ],
      },
      {
        type: 'element',
        tagName: 'center',
        properties: {},
        children: [
          {
            type: 'element',
            tagName: 'img',
            properties: {
              src: 'image.png',
              alt: 'image',
            },
            children: [],
          },
        ],
      },
      {
        type: 'paragraph',
        children: [
          {
            type: 'text',
            value: 'world',
          },
        ],
      },
    ]);
  });
});
