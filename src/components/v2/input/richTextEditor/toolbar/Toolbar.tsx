import { useEditorState, type Editor } from '@tiptap/react';
import { useCallback, type ReactElement } from 'react';
import { getTestId } from '../../../utils';
import { Dropdown } from '../../dropdown';
import styles from '../RichTextEditor.module.scss';
import {
	AlignCenterIcon,
	AlignLeftIcon,
	AlignRightIcon,
	ClearColorsIcon,
	HighlightIcon,
	LinkIcon,
	PaletteIcon,
} from '../assets';
import type { RichTextEditorHiddenMenu } from '../types';
import ColorButton from './ColorButton';
import ToolbarButton from './ToolbarButton';

type HeadingLevel = 1 | 2 | 3;

const TEXT_TYPES = [
	{ value: 'p', label: 'Paragraph' },
	{ value: 'h1', label: 'Heading 1' },
	{ value: 'h2', label: 'Heading 2' },
	{ value: 'h3', label: 'Heading 3' },
];

const ALIGNMENTS = [
	{ value: 'left', label: 'Align left', Icon: AlignLeftIcon },
	{ value: 'center', label: 'Align center', Icon: AlignCenterIcon },
	{ value: 'right', label: 'Align right', Icon: AlignRightIcon },
];

interface ToolbarProps {
	editor: Editor;
	hiddenMenu: RichTextEditorHiddenMenu;
	onLinkClick: () => void;
	dataTestId?: string | undefined;
}

const Toolbar = ({
	editor,
	hiddenMenu,
	onLinkClick,
	dataTestId,
}: ToolbarProps): ReactElement | null => {
	const state = useEditorState({
		editor,
		selector: ({ editor: current }) => ({
			bold: current.isActive('bold'),
			italic: current.isActive('italic'),
			underline: current.isActive('underline'),
			strike: current.isActive('strike'),
			link: current.isActive('link'),
			color: current.getAttributes('textStyle')['color'] as string | undefined,
			highlighted: current.isActive('highlight'),
			highlight: current.getAttributes('highlight')['color'] as string | undefined,
			headingLevel: current.isActive('heading')
				? (current.getAttributes('heading')['level'] as number)
				: 0,
			align: ALIGNMENTS.find(({ value }) => current.isActive({ textAlign: value }))?.value,
		}),
	});

	const focusEditor = useCallback(() => {
		editor.commands.focus();
	}, [editor]);

	const chain = () => editor.chain().focus();
	const testId = (part: string) => getTestId(dataTestId, part);

	const marks = [
		{
			key: 'bold' as const,
			label: 'Bold',
			text: 'B',
			onClick: () => chain().toggleBold().run(),
		},
		{
			key: 'italic' as const,
			label: 'Italic',
			text: 'I',
			onClick: () => chain().toggleItalic().run(),
		},
		{
			key: 'underline' as const,
			label: 'Underline',
			text: 'U',
			onClick: () => chain().toggleUnderline().run(),
		},
		{
			key: 'strike' as const,
			label: 'Strikethrough',
			text: 'S',
			onClick: () => chain().toggleStrike().run(),
		},
	].filter(({ key }) => !hiddenMenu[key]);

	// The menu offers levels 1 to 3, but pasted or stored content can hold deeper headings.
	const { headingLevel } = state;
	const textTypes =
		headingLevel > 3
			? [...TEXT_TYPES, { value: `h${headingLevel}`, label: `Heading ${headingLevel}` }]
			: TEXT_TYPES;

	const handleTextTypeChange = (value: string) => {
		if (value === 'p') {
			chain().setParagraph().run();
			return;
		}
		const level = Number(value.slice(1));
		if (level <= 3) {
			chain()
				.setHeading({ level: level as HeadingLevel })
				.run();
		}
	};

	const { color, textType, align, link } = hiddenMenu;
	if (marks.length === 0 && color && textType && align && link) return null;

	return (
		<div role='group' aria-label='Text formatting' className={styles.toolbar}>
			{marks.map(({ key, label, text, onClick }) => (
				<ToolbarButton
					key={key}
					label={label}
					active={state[key]}
					className={styles[key]}
					dataTestId={testId(key)}
					onClick={onClick}
				>
					{text}
				</ToolbarButton>
			))}

			{!color && (
				<>
					<ColorButton
						label='Text color'
						Icon={PaletteIcon}
						color={state.color}
						dataTestId={testId('text-color')}
						// Focusing the editor here would close the picker on the first drag.
						onSelect={(value) => editor.chain().setColor(value).run()}
						onCommit={focusEditor}
					/>
					<ColorButton
						label='Highlight color'
						Icon={HighlightIcon}
						color={state.highlight}
						dataTestId={testId('highlight-color')}
						onSelect={(value) => editor.chain().setHighlight({ color: value }).run()}
						onCommit={focusEditor}
					/>
				</>
			)}

			{!textType && (
				<Dropdown
					aria-label='Text type'
					size='xs'
					value={headingLevel ? `h${headingLevel}` : 'p'}
					options={textTypes}
					className={styles.textType}
					dataTestId={testId('text-type')}
					onChange={handleTextTypeChange}
				/>
			)}

			{!align &&
				ALIGNMENTS.map(({ value, label, Icon }) => (
					<ToolbarButton
						key={value}
						label={label}
						active={state.align === value}
						dataTestId={testId(`align-${value}`)}
						onClick={() => chain().setTextAlign(value).run()}
					>
						<Icon />
					</ToolbarButton>
				))}

			{!link && (
				<ToolbarButton
					label='Link'
					active={state.link}
					dataTestId={testId('link')}
					onClick={onLinkClick}
				>
					<LinkIcon />
				</ToolbarButton>
			)}

			{!color && (state.color || state.highlighted) && (
				<ToolbarButton
					label='Clear colors'
					dataTestId={testId('clear-colors')}
					onClick={() => chain().unsetColor().unsetHighlight().run()}
				>
					<ClearColorsIcon />
				</ToolbarButton>
			)}
		</div>
	);
};

export default Toolbar;
