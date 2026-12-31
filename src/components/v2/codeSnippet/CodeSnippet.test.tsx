import { act, fireEvent, render, screen } from '@testing-library/react';
import CodeSnippet from './CodeSnippet';
import { highlightLines } from './highlight';

const mockClipboard = (clipboard: unknown) => {
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard });
};

const clickCopy = async () => {
	await act(async () => {
		fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
	});
};

describe('highlightLines', () => {
	const typesOf = (code: string, language: string) =>
		highlightLines(code, language)
			.flat()
			.flatMap(({ types }) => types);

	test.each([
		['json', '{"a": 1}', 'property'],
		['yaml', 'a: 1', 'key'],
		['shell', 'echo "a"', 'string'],
		['HTML', '<b>a</b>', 'tag'],
		['hcl', 'a = true', 'boolean'],
	])('highlights %s', (language, code, type) => {
		expect(typesOf(code, language)).toContain(type);
	});

	test('keeps the code of an unknown language as is', () => {
		expect(highlightLines('a <b>', 'nope')).toEqual([[{ text: 'a <b>', types: [] }]]);
	});

	test('splits a token that spans lines and keeps empty lines', () => {
		const lines = highlightLines('/* a\n\nb */', 'javascript');

		expect(lines).toHaveLength(3);
		expect(lines[1]).toEqual([]);
		expect(lines[2]?.[0]?.types).toContain('comment');
	});
});

describe('CodeSnippet', () => {
	afterEach(() => jest.useRealTimers());

	test('renders the exact source, also with line numbers', () => {
		const code = '{\n  "a": [1, null],\n\n  "b": "<i>"\n}';
		const { container } = render(<CodeSnippet code={code} showLineNumbers />);

		expect(container.querySelector('code')?.textContent).toBe(code);
	});

	test('renders an empty block when the code is missing', () => {
		const code = JSON.stringify(undefined);
		const { container } = render(<CodeSnippet code={code} copy />);

		expect(container.querySelector('code')).toHaveTextContent('');
	});

	test('names the block', () => {
		render(<CodeSnippet code='{}' aria-label='Policy' />);

		expect(screen.getByRole('group', { name: 'Policy' })).toBeInTheDocument();
	});

	test('has no copy button by default', () => {
		render(<CodeSnippet code='{}' />);

		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});

	test('copies the code and resets the feedback', async () => {
		jest.useFakeTimers();
		const writeText = jest.fn().mockResolvedValue(undefined);
		mockClipboard({ writeText });
		render(<CodeSnippet code='{"a":1}' copy />);

		await clickCopy();
		expect(writeText).toHaveBeenCalledWith('{"a":1}');
		expect(screen.getByRole('status')).toHaveTextContent('Copied');

		act(() => {
			jest.runAllTimers();
		});
		expect(screen.getByRole('status')).toHaveTextContent('');
	});

	test.each([
		['is rejected', { writeText: () => Promise.reject(new Error('denied')) }],
		['is unavailable', undefined],
	])('reports a failure when the clipboard %s', async (_, clipboard) => {
		mockClipboard(clipboard);
		render(<CodeSnippet code='{}' copy />);

		await clickCopy();
		expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
	});

	test('the copy button does not submit a form', async () => {
		mockClipboard({ writeText: jest.fn().mockResolvedValue(undefined) });
		const onSubmit = jest.fn((event) => event.preventDefault());
		render(
			<form onSubmit={onSubmit}>
				<CodeSnippet code='{}' copy />
			</form>
		);

		await clickCopy();
		expect(onSubmit).not.toHaveBeenCalled();
	});
});
