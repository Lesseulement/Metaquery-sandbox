import type { editor, languages } from 'monaco-editor';

export const languageId = 'metaquery';
export const themeId = 'metaquery-light';

export const metaQueryLanguage: languages.IMonarchLanguage = {
  defaultToken: '',
  keywords: ['for', 'in', 'where', 'return', 'order', 'by'],
  tokenizer: {
    root: [
      [/\s+/, ''],
      [/"(?:[^"\\]|\\.)*"?/, 'string'],
      [/'(?:[^'\\]|\\.)*'?/, 'string'],
      [/\$[a-zA-Z_]\w*/, 'variable'],
      [/\.[a-zA-Z_]\w*/, 'attribute'],
      [/\d+(?:\.\d+)?/, 'number'],
      [/(?:elements|count|sum|min|max)(?=\s*\()/, 'function'],
      [/[a-zA-Z_]\w*/, { cases: { '@keywords': 'keyword', '@default': 'identifier' } }],
      [/[=<>!+*/-]+/, 'operator'],
    ],
  },
};

export const metaQueryTheme: editor.IStandaloneThemeData = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'keyword.metaquery', foreground: '7837A1', fontStyle: 'bold' },
    { token: 'variable.metaquery', foreground: '135FB4' },
    { token: 'function.metaquery', foreground: '00685E' },
    { token: 'attribute.metaquery', foreground: '334155' },
    { token: 'string.metaquery', foreground: '9D401C' },
    { token: 'number.metaquery', foreground: '126C33' },
  ],
  colors: {},
};
