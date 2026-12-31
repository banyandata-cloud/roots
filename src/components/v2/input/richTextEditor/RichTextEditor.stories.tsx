import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { CodeSnippet } from '../../codeSnippet';
import { ThemedContainer } from '../../helpers';
import RichTextEditor from './RichTextEditor';
import RichTextEditorDoc from './Story/RichTextEditorDoc';

const meta: Meta<typeof RichTextEditor> = {
	title: 'Components/v2/Input/RichTextEditor',
	component: RichTextEditor,
	tags: ['autodocs'],
	parameters: {
		docs: {
			page: RichTextEditorDoc,
		},
		layout: 'padded',
	},
	decorators: [
		(Story) => (
			<ThemedContainer theme='light'>
				<Story />
			</ThemedContainer>
		),
	],
};

export default meta;

type Story = StoryObj<typeof RichTextEditor>;

const CONTENT =
	'<h2>Access review</h2><p>Rotate the <strong>root keys</strong> every <mark data-color="#fef0c7" style="background-color: #fef0c7; color: inherit">90 days</mark>. See the <a href="https://example.com">policy</a>.</p><ul><li><p>Production</p></li><li><p>Staging</p></li></ul>';

const WithOutput = () => {
	const [html, setHtml] = useState(CONTENT);

	return (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
			<RichTextEditor defaultContent={html} setContent={setHtml} />
			<CodeSnippet language='html' code={html} />
		</div>
	);
};

export const Default: Story = {};

export const Output: Story = {
	render: () => <WithOutput />,
};

export const ReducedToolbar: Story = {
	args: { hiddenMenu: { color: true, textType: true, align: true, link: true } },
};

export const ReadOnly: Story = {
	args: { defaultContent: CONTENT, editable: false },
};
