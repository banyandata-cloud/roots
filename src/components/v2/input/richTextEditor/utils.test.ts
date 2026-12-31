import { toHexColor, toHref } from './utils';

describe('toHref', () => {
	test.each([
		['https://example.com/a?b=1', 'https://example.com/a?b=1'],
		[' example.com ', 'https://example.com'],
		['localhost:3000/a', 'https://localhost:3000/a'],
		['me@example.com', 'mailto:me@example.com'],
		['mailto:me@example.com', 'mailto:me@example.com'],
		['tel:123', 'tel:123'],
	])('accepts %s', (input, href) => {
		expect(toHref(input)).toBe(href);
	});

	test.each([
		'',
		'two words',
		'javascript:alert(1)',
		'JaVaScRiPt:alert(1)',
		'data:text/html,a',
		'https://',
	])('rejects "%s"', (input) => {
		expect(toHref(input)).toBeNull();
	});
});

test.each([
	['#FF0000', '#ff0000'],
	['#f0a', '#ff00aa'],
	['rgb(255, 0, 10)', '#ff000a'],
	['rgba(1, 2, 3, 0.5)', '#010203'],
	['red', undefined],
	[undefined, undefined],
])('toHexColor(%s)', (color, hex) => {
	expect(toHexColor(color)).toBe(hex);
});
