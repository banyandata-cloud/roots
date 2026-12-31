import { Heading, Source, Subtitle, Title } from '@storybook/addon-docs/blocks';
import { LinkHeader, PropsTable } from '../../docs';

const propsData = [
	{
		prop: 'code',
		type: 'string',
		description: 'Source shown in the block.',
		default: '-',
	},
	{
		prop: 'language',
		type: 'string',
		description: 'Language name or alias. Unknown languages are shown without highlighting.',
		default: `'json'`,
	},
	{
		prop: 'copy',
		type: 'boolean',
		description: 'Shows a button that copies the code and reports whether that worked.',
		default: 'false',
	},
	{
		prop: 'showLineNumbers',
		type: 'boolean',
		description: 'Shows line numbers. They are never part of selected text.',
		default: 'false',
	},
	{
		prop: 'className',
		type: 'string',
		description: 'Class name of the root element.',
		default: '-',
	},
	{
		prop: 'aria-label',
		type: 'string',
		description: 'Accessible name of the code block.',
		default: '-',
	},
	{
		prop: 'dataTestId',
		type: 'string',
		description: 'data-testid of the code block. The copy button gets <dataTestId>-copy.',
		default: '-',
	},
];

const CodeSnippetDoc = () => (
	<>
		<Title />
		<Subtitle>
			Shows a block of code with syntax highlighting, optional line numbers and a copy button.
			It follows the light or dark theme.
		</Subtitle>

		<LinkHeader githubLink='https://github.com/banyandata-cloud/roots/tree/main/src/components/v2/codeSnippet' />

		<Heading>API</Heading>
		<p>Props accepted by the CodeSnippet component.</p>
		<PropsTable data={propsData} />

		<Heading>Languages</Heading>
		<p>
			json, yaml, bash (shell), html (xml, svg), css, javascript, typescript, jsx, tsx,
			python, sql, hcl, docker, powershell and rego. Add others in
			codeSnippet/highlight/index.ts.
		</p>

		<Heading>Usage</Heading>
		<p>
			Import it from its own entry point and load the page or component that uses it lazily,
			so its libraries are not part of the app&apos;s first download.
		</p>
		<Source
			language='tsx'
			code={`import { CodeSnippet } from '@banyandata-cloud/roots/code-snippet';

<CodeSnippet language='yaml' code={manifest} copy showLineNumbers />`}
		/>
	</>
);

export default CodeSnippetDoc;
