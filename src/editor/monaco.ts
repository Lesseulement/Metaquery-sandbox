import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import 'monaco-editor/esm/vs/editor/contrib/hover/browser/hoverContribution';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import { languageId, metaQueryLanguage, metaQueryTheme, themeId } from './metaQueryLanguage';

self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
monaco.languages.register({ id: languageId, aliases: ['MetaQuery'] });
monaco.languages.setMonarchTokensProvider(languageId, metaQueryLanguage);
monaco.editor.defineTheme(themeId, metaQueryTheme);
loader.config({ monaco });

export { monaco };
