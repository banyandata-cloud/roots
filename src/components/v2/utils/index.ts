import type { AriaAttributes, ChangeEvent } from 'react';

export interface TestIdProps {
	/**
	 * `data-testid` of the control. Components that render several controls use it as a prefix
	 * instead (`<dataTestId>-<control>`) and do not set it on their root element.
	 */
	dataTestId?: string | undefined;
}

export type AriaLabelProps = Pick<
	AriaAttributes,
	'aria-label' | 'aria-labelledby' | 'aria-describedby'
>;

/** Joins the truthy class names. */
export function classes(...args: (string | false | null | undefined)[]): string {
	return args.filter(Boolean).join(' ');
}

/** Lower-kebab-cases a value for use in a test id. */
export function toTestIdPart(value: unknown): string {
	return String(value ?? '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/** Builds `<prefix>-<part>-<part>`; undefined without a prefix, so no attribute is rendered. */
export function getTestId(prefix: string | undefined, ...parts: unknown[]): string | undefined {
	if (!prefix) return undefined;
	return [prefix, ...parts.map(toTestIdPart)].filter(Boolean).join('-');
}

/** Picks the `aria-*` entries out of a props object. */
export function pickAriaProps(props: object): AriaAttributes {
	return Object.fromEntries(Object.entries(props).filter(([key]) => key.startsWith('aria-')));
}

/** Reads the name, value and dataset of a form control change event. */
export function inputHelper(
	event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
): {
	fieldName: string;
	fieldValue: string | boolean;
	dataset: DOMStringMap;
} {
	const { name, value, dataset, type } = event.target;

	let fieldValue: string | boolean = value;

	if (event.target instanceof HTMLInputElement && ['checkbox', 'radio'].includes(type)) {
		fieldValue = event.target.checked;
	}

	return {
		fieldName: name,
		fieldValue,
		dataset,
	};
}
