import { Heading, Source, Subtitle, Title } from '@storybook/addon-docs/blocks';
import { LinkHeader, PropsTable } from '../../../docs';

const propsData = [
	{
		prop: 'defaultContent',
		type: 'string',
		description: `HTML shown in the editor. A later change replaces the content, for example when a form loads or resets. While the user is typing only a change to '' is applied.`,
		default: `''`,
	},
	{
		prop: 'setContent',
		type: '(html: string) => void',
		description: 'Called with the HTML after every edit by the user.',
		default: '-',
	},
	{
		prop: 'placeholder',
		type: 'string',
		description: 'Shown while the editor is empty.',
		default: `'Your text here...'`,
	},
	{
		prop: 'hiddenMenu',
		type: 'RichTextEditorHiddenMenu',
		description:
			'Toolbar groups to leave out: bold, italic, underline, strike, color, textType, align, link.',
		default: '{}',
	},
	{
		prop: 'editable',
		type: 'boolean',
		description: 'When false the content is read-only and the toolbar is not shown.',
		default: 'true',
	},
	{
		prop: 'className',
		type: 'string',
		description: 'Class name of the root element.',
		default: '-',
	},
	{
		prop: 'aria-label, aria-labelledby, aria-describedby',
		type: 'string',
		description: 'Accessible name and description of the editable area.',
		default: `'Rich text editor'`,
	},
	{
		prop: 'dataTestId',
		type: 'string',
		description:
			'data-testid of the editable area. Controls get a suffix: -bold, -italic, -underline, -strike, -text-color, -highlight-color, -clear-colors (shown on colored text), -text-type, -align-left, -align-center, -align-right, -link; in the link dialog -link-url, -link-apply, -link-cancel.',
		default: '-',
	},
];

const RichTextEditorDoc = () => (
	<>
		<Title />
		<Subtitle>Edits formatted text and returns it as HTML.</Subtitle>

		<LinkHeader githubLink='https://github.com/banyandata-cloud/roots/tree/main/src/components/v2/input/richTextEditor' />

		<Heading>API</Heading>
		<p>Props accepted by the RichTextEditor component.</p>
		<PropsTable data={propsData} />

		<Heading>Security</Heading>
		<p>
			The link dialog accepts web, email and phone addresses only. The returned HTML is still
			user input: sanitize it before rendering it anywhere else.
		</p>

		<Heading>Usage</Heading>
		<p>
			Import it from its own entry point and load the page or component that uses it lazily,
			so its libraries are not part of the app&apos;s first download.
		</p>
		<Source
			language='tsx'
			code={`import { RichTextEditor } from '@banyandata-cloud/roots/rich-text-editor';

<RichTextEditor
  defaultContent={form.description}
  setContent={(description) => setForm({ ...form, description })}
  hiddenMenu={{ align: true }}
/>`}
		/>
	</>
);

export default RichTextEditorDoc;
