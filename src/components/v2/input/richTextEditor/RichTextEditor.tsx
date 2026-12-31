import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { classes } from '../../utils';
import styles from './RichTextEditor.module.scss';
import LinkDialog from './linkDialog/LinkDialog';
import Toolbar from './toolbar/Toolbar';
import type { RichTextEditorProps } from './types';

const RichTextEditor = (props: RichTextEditorProps): ReactElement => {
	const {
		defaultContent = '',
		setContent,
		placeholder = 'Your text here...',
		hiddenMenu = {},
		editable = true,
		className,
		dataTestId,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
		'aria-describedby': ariaDescribedby,
	} = props;

	// Null while the link dialog is closed.
	const [linkUrl, setLinkUrl] = useState<string | null>(null);

	// The extensions are created once, so the placeholder is read through a ref.
	const placeholderRef = useRef(placeholder);
	placeholderRef.current = placeholder;

	const extensions = useMemo(
		() => [
			StarterKit,
			Underline,
			TextStyle,
			Color,
			Highlight.configure({ multicolor: true }),
			TextAlign.configure({ types: ['heading', 'paragraph'] }),
			// A click while editing places the cursor. In read-only mode links open natively.
			Link.configure({ openOnClick: false, autolink: true, defaultProtocol: 'https' }),
			Placeholder.configure({ placeholder: () => placeholderRef.current }),
		],
		[]
	);

	const attributes: Record<string, string> = {
		role: 'textbox',
		'aria-multiline': 'true',
		'aria-readonly': String(!editable),
		...(ariaLabelledby
			? { 'aria-labelledby': ariaLabelledby }
			: { 'aria-label': ariaLabel ?? 'Rich text editor' }),
		...(ariaDescribedby && { 'aria-describedby': ariaDescribedby }),
		...(dataTestId && { 'data-testid': dataTestId }),
	};

	const editor = useEditor({
		extensions,
		content: defaultContent,
		editable,
		editorProps: { attributes },
		// The toolbar subscribes to the state it shows, so typing doesn't re-render everything.
		shouldRerenderOnTransaction: false,
		onUpdate: ({ editor: current }) => setContent?.(current.getHTML()),
	});

	useEffect(() => {
		// `false`: switching modes is not an edit, so it must not call setContent.
		if (editor && editor.isEditable !== editable) editor.setEditable(editable, false);
	}, [editor, editable]);

	const appliedContentRef = useRef(defaultContent);
	useEffect(() => {
		if (!editor || appliedContentRef.current === defaultContent) return;
		appliedContentRef.current = defaultContent;

		const isCurrent = defaultContent ? defaultContent === editor.getHTML() : editor.isEmpty;
		// While typing, a value passed back by the parent can be behind the editor.
		if (isCurrent || (defaultContent && editor.isFocused)) return;
		editor.commands.setContent(defaultContent, false);
	}, [editor, defaultContent]);

	const hasLink = linkUrl !== null && Boolean(editor?.isActive('link'));

	const handleLinkClick = () => {
		setLinkUrl((editor?.getAttributes('link')['href'] as string | undefined) ?? '');
	};

	const handleLinkApply = (href: string | null) => {
		const text = linkUrl?.trim() ?? '';
		setLinkUrl(null);
		if (!editor) return;

		const chain = editor.chain().focus();
		if (!href) {
			chain.extendMarkRange('link').unsetLink().run();
		} else if (editor.state.selection.empty && !editor.isActive('link')) {
			// Nothing to turn into a link, so insert the address itself.
			chain
				.insertContent({ type: 'text', text, marks: [{ type: 'link', attrs: { href } }] })
				.unsetMark('link')
				.run();
		} else {
			chain.extendMarkRange('link').setLink({ href }).run();
		}
	};

	return (
		<div className={classes(styles.root, className)}>
			{editor && editable && (
				<Toolbar
					editor={editor}
					hiddenMenu={hiddenMenu}
					dataTestId={dataTestId}
					onLinkClick={handleLinkClick}
				/>
			)}
			<EditorContent
				editor={editor}
				className={classes(styles.editor, !editable && styles.readOnly)}
			/>
			<LinkDialog
				open={linkUrl !== null}
				url={linkUrl ?? ''}
				hasLink={hasLink}
				dataTestId={dataTestId}
				onUrlChange={setLinkUrl}
				onApply={handleLinkApply}
				onClose={() => setLinkUrl(null)}
			/>
		</div>
	);
};

export default RichTextEditor;
