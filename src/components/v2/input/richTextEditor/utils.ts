const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

/**
 * Turns what a user typed into a link target: `example.com` becomes `https://example.com` and
 * `me@example.com` becomes a `mailto:` link. Returns null for anything that is not a safe,
 * valid address, such as `javascript:` URLs.
 */
export const toHref = (input: string): string | null => {
	const value = input.trim();
	if (!value || /\s/.test(value)) return null;

	// A colon followed by digits is a port (`localhost:3000`), not a protocol.
	const hasProtocol = /^[a-z][a-z0-9+.-]*:(?!\d+(\/|$))/i.test(value) || /^tel:/i.test(value);
	let href = value;
	if (!hasProtocol) {
		href = /^[^\s@/]+@[^\s@/]+$/.test(value) ? `mailto:${value}` : `https://${value}`;
	}

	try {
		return ALLOWED_PROTOCOLS.includes(new URL(href).protocol) ? href : null;
	} catch {
		return null;
	}
};

/** Converts a CSS colour to the `#rrggbb` a colour input needs; undefined if it can't. */
export const toHexColor = (color: string | undefined): string | undefined => {
	if (!color) return undefined;
	if (/^#[\da-f]{6}$/i.test(color)) return color.toLowerCase();
	if (/^#[\da-f]{3}$/i.test(color)) return color.toLowerCase().replace(/[\da-f]/g, '$&$&');

	const channels = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(color)?.slice(1);
	if (!channels) return undefined;
	return `#${channels.map((channel) => Number(channel).toString(16).padStart(2, '0')).join('')}`;
};
