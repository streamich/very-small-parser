import {parse} from './setup';

describe('table', () => {
  it('preserves both columns when the header cells are empty', () => {
    const ast = parse(`| | |
|---|---|
| Vendor | Abrakadabra |
| Product and version | Chocolate 1.2.3 |`);

    expect(ast).toMatchObject({
      type: 'root',
      children: [
        {
          type: 'table',
          align: [null, null],
          children: [
            {
              type: 'tableRow',
              children: [
                {type: 'tableCell', children: []},
                {type: 'tableCell', children: []},
              ],
            },
            {
              type: 'tableRow',
              children: [
                {type: 'tableCell', children: [{type: 'text', value: 'Vendor'}]},
                {type: 'tableCell', children: [{type: 'text', value: 'Abrakadabra'}]},
              ],
            },
            {
              type: 'tableRow',
              children: [
                {type: 'tableCell', children: [{type: 'text', value: 'Product and version'}]},
                {type: 'tableCell', children: [{type: 'text', value: 'Chocolate 1.2.3'}]},
              ],
            },
          ],
        },
      ],
    });
  });

  it('preserves adjacent empty cells and escaped pipes', () => {
    const ast = parse(`| first || last |
|---|---|---|
|| middle | a\\|b |
| one |||`);

    expect(ast).toMatchObject({
      type: 'root',
      children: [
        {
          type: 'table',
          children: [
            {
              type: 'tableRow',
              children: [
                {type: 'tableCell', children: [{type: 'text', value: 'first'}]},
                {type: 'tableCell', children: []},
                {type: 'tableCell', children: [{type: 'text', value: 'last'}]},
              ],
            },
            {
              type: 'tableRow',
              children: [
                {type: 'tableCell', children: []},
                {type: 'tableCell', children: [{type: 'text', value: 'middle'}]},
                {type: 'tableCell', children: [{type: 'text', value: 'a|b'}]},
              ],
            },
            {
              type: 'tableRow',
              children: [
                {type: 'tableCell', children: [{type: 'text', value: 'one'}]},
                {type: 'tableCell', children: []},
                {type: 'tableCell', children: []},
              ],
            },
          ],
        },
      ],
    });
  });

  it('can parse a basic table', () => {
    const ast = parse(`Table:

| Header 1 | Header 2 |
| -------- | -------- |
| Cell 1   | Cell 2   |`);
    expect(ast).toMatchObject({
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            {
              type: 'text',
              value: 'Table:',
            },
          ],
        },
        {
          type: 'table',
          children: [
            {
              type: 'tableRow',
              children: [
                {
                  type: 'tableCell',
                  children: [
                    {
                      type: 'text',
                      value: 'Header 1',
                    },
                  ],
                },
                {
                  type: 'tableCell',
                  children: [
                    {
                      type: 'text',
                      value: 'Header 2',
                    },
                  ],
                },
              ],
            },
            {
              type: 'tableRow',
              children: [
                {
                  type: 'tableCell',
                  children: [
                    {
                      type: 'text',
                      value: 'Cell 1',
                    },
                  ],
                },
                {
                  type: 'tableCell',
                  children: [
                    {
                      type: 'text',
                      value: 'Cell 2',
                    },
                  ],
                },
              ],
            },
          ],
          align: [null, null],
        },
      ],
    });
  });

  it('can the most minimal table', () => {
    const ast = parse(`Table:

foo
|---|
bar`);
    expect(ast).toMatchObject({
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            {
              type: 'text',
              value: 'Table:',
            },
          ],
        },
        {
          type: 'table',
          children: [
            {
              type: 'tableRow',
              children: [
                {
                  type: 'tableCell',
                  children: [
                    {
                      type: 'text',
                      value: 'foo',
                    },
                  ],
                },
              ],
            },
            {
              type: 'tableRow',
              children: [
                {
                  type: 'tableCell',
                  children: [
                    {
                      type: 'text',
                      value: 'bar',
                    },
                  ],
                },
              ],
            },
          ],
          align: [null],
        },
      ],
    });
  });

  it('parses out table column alignment', () => {
    const ast = parse(
      `| Left | Center | Right | None |
|:---- |:------:| -----:|------|
| foo  | bar    | baz   | qux  |`,
    );
    expect(ast).toMatchObject({
      type: 'root',
      children: [
        {
          type: 'table',
          align: ['left', 'center', 'right', null],
        },
      ],
    });
  });
});
