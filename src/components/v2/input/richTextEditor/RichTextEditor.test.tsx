import { act, fireEvent, render, screen } from '@testing-library/react';
import type { Editor } from '@tiptap/react';
import RichTextEditor from './RichTextEditor';
import type { RichTextEditorProps } from './types';

// Runs the real tiptap; jsdom only lacks the layout APIs ProseMirror uses to scroll.
beforeAll(() => {
	Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Range.prototype.getBoundingClientRect = () => new DOMRect();
	document.elementFromPoint = () => null;
	window.scrollBy = () => {};
});

const area = () => screen.getByRole('textbox', { name: 'Rich text editor' });
// tiptap exposes the instance on its DOM node.
const getEditor = () => (area() as HTMLElement & { editor: Editor }).editor;
const button = (name: string) => screen.getByRole('button', { name });

const selectAll = () => {
	act(() => {
		getEditor().commands.selectAll();
	});
};

const setup = (props: RichTextEditorProps = {}) => {
	const setContent = jest.fn();
	const view = render(<RichTextEditor setContent={setContent} {...props} />);
	return { setContent, ...view };
};

describe('formatting', () => {
	test.each([
		['Bold', '<p><strong>text</strong></p>'],
		['Italic', '<p><em>text</em></p>'],
		['Underline', '<p><u>text</u></p>'],
		['Strikethrough', '<p><s>text</s></p>'],
	])('%s toggles the mark and its pressed state', (name, html) => {
		const { setContent } = setup({ defaultContent: '<p>text</p>' });
		selectAll();

		fireEvent.click(button(name));
		expect(setContent).toHaveBeenLastCalledWith(html);
		expect(button(name)).toHaveAttribute('aria-pressed', 'true');

		fireEvent.click(button(name));
		expect(setContent).toHaveBeenLastCalledWith('<p>text</p>');
		expect(button(name)).toHaveAttribute('aria-pressed', 'false');
	});

	test('aligns text', () => {
		const { setContent } = setup({ defaultContent: '<p>text</p>' });
		fireEvent.click(button('Align center'));

		expect(setContent).toHaveBeenLastCalledWith('<p style="text-align: center;">text</p>');
		expect(button('Align center')).toHaveAttribute('aria-pressed', 'true');
	});

	test('dragging the pickers keeps the last colour, and both can be cleared', () => {
		const { setContent } = setup({ defaultContent: '<p>text</p>' });
		selectAll();
		expect(screen.queryByRole('button', { name: 'Clear colors' })).not.toBeInTheDocument();

		['#ff0000', '#00ff00'].forEach((value) => {
			fireEvent.input(screen.getByLabelText('Highlight color'), { target: { value } });
			fireEvent.input(screen.getByLabelText('Text color'), { target: { value } });
		});
		expect(getEditor().getAttributes('highlight')['color']).toBe('#00ff00');
		expect(screen.getByLabelText('Text color')).toHaveValue('#00ff00');

		fireEvent.click(button('Clear colors'));
		expect(setContent).toHaveBeenLastCalledWith('<p>text</p>');
	});

	test('choosing the current heading again keeps it', () => {
		setup({ defaultContent: '<h2>text</h2>', dataTestId: 'notes' });
		const trigger = () => screen.getByTestId('notes-text-type');
		expect(trigger()).toHaveTextContent('Heading 2');

		fireEvent.click(trigger());
		fireEvent.click(screen.getByTestId('notes-text-type-option-h2'));
		expect(getEditor().getHTML()).toBe('<h2>text</h2>');
	});

	test('keeps and names heading levels the menu does not offer', () => {
		setup({ defaultContent: '<h4>text</h4>', dataTestId: 'notes' });

		expect(getEditor().getHTML()).toBe('<h4>text</h4>');
		expect(screen.getByTestId('notes-text-type')).toHaveTextContent('Heading 4');
	});
});

describe('links', () => {
	const applyUrl = (url: string) => {
		fireEvent.click(button('Link'));
		const field = screen.getByLabelText('URL');
		fireEvent.change(field, { target: { value: url } });
		fireEvent.keyDown(field, { key: 'Enter' });
	};
	const href = () => getEditor().view.dom.querySelector('a')?.getAttribute('href');

	test('links the selection and adds the protocol', () => {
		setup({ defaultContent: '<p>text</p>' });
		selectAll();
		applyUrl('example.com');

		expect(href()).toBe('https://example.com');
		expect(getEditor().getText()).toBe('text');
	});

	test('inserts the address when nothing is selected', () => {
		setup();
		applyUrl('example.com');

		expect(href()).toBe('https://example.com');
		expect(getEditor().getText()).toBe('example.com');
	});

	test('rejects unsafe addresses and keeps the dialog open', () => {
		const { setContent } = setup({ defaultContent: '<p>text</p>' });
		selectAll();
		applyUrl('javascript:alert(1)');

		expect(screen.getByText(/Enter a valid web address/)).toBeInTheDocument();
		expect(setContent).not.toHaveBeenCalled();
	});

	test('edits and removes an existing link', () => {
		setup({ defaultContent: '<p><a href="https://a.com">text</a></p>' });
		selectAll();
		fireEvent.click(button('Link'));
		expect(screen.getByLabelText('URL')).toHaveValue('https://a.com');
		fireEvent.click(button('Cancel'));

		applyUrl('');
		expect(getEditor().getHTML()).toBe('<p>text</p>');
	});

	test('applying a link does not submit a surrounding form', () => {
		const onSubmit = jest.fn((event) => event.preventDefault());
		render(
			<form onSubmit={onSubmit}>
				<RichTextEditor />
			</form>
		);
		applyUrl('example.com');
		fireEvent.click(button('Bold'));

		expect(onSubmit).not.toHaveBeenCalled();
	});
});

describe('props', () => {
	test('applies later content without reporting it as an edit', () => {
		const { rerender, setContent } = setup();
		rerender(<RichTextEditor setContent={setContent} defaultContent='<p>loaded</p>' />);
		expect(area()).toHaveTextContent('loaded');

		rerender(<RichTextEditor setContent={setContent} defaultContent='' />);
		expect(getEditor().isEmpty).toBe(true);
		expect(setContent).not.toHaveBeenCalled();
	});

	test('while focused, ignores a late value but applies a reset', () => {
		const { rerender } = setup({ defaultContent: '<p>ab</p>' });
		act(() => area().focus());
		expect(getEditor().isFocused).toBe(true);

		rerender(<RichTextEditor defaultContent='<p>a</p>' />);
		expect(area()).toHaveTextContent('ab');
		rerender(<RichTextEditor defaultContent='' />);
		expect(getEditor().isEmpty).toBe(true);
	});

	test('calls the latest setContent', () => {
		const { rerender, setContent } = setup({ defaultContent: '<p>text</p>' });
		const latest = jest.fn();
		rerender(<RichTextEditor defaultContent='<p>text</p>' setContent={latest} />);
		fireEvent.click(button('Align right'));

		expect(latest).toHaveBeenCalledTimes(1);
		expect(setContent).not.toHaveBeenCalled();
	});

	test('follows editable after mount and hides the toolbar when read-only', () => {
		const { rerender, setContent } = setup({ editable: false });
		expect(area()).toHaveAttribute('contenteditable', 'false');
		expect(area()).toHaveAttribute('aria-readonly', 'true');
		expect(screen.queryByRole('group')).not.toBeInTheDocument();

		rerender(<RichTextEditor setContent={setContent} editable />);
		expect(area()).toHaveAttribute('contenteditable', 'true');
		expect(area()).toHaveAttribute('aria-readonly', 'false');
		expect(screen.getByRole('group', { name: 'Text formatting' })).toBeInTheDocument();
		expect(setContent).not.toHaveBeenCalled();
	});

	test('updates the placeholder', () => {
		const { rerender } = setup({ placeholder: 'One' });
		rerender(<RichTextEditor placeholder='Two' />);

		expect(area().querySelector('p')).toHaveAttribute('data-placeholder', 'Two');
	});

	test('hides toolbar groups, and the toolbar once all are hidden', () => {
		const { rerender } = setup({ hiddenMenu: { bold: true, color: true, align: true } });
		expect(screen.queryByRole('button', { name: 'Bold' })).not.toBeInTheDocument();
		expect(screen.queryByLabelText('Text color')).not.toBeInTheDocument();
		expect(button('Italic')).toBeInTheDocument();

		const all = ['bold', 'italic', 'underline', 'strike', 'color', 'textType', 'align', 'link'];
		rerender(<RichTextEditor hiddenMenu={Object.fromEntries(all.map((key) => [key, true]))} />);
		expect(screen.queryByRole('group')).not.toBeInTheDocument();
	});
});
