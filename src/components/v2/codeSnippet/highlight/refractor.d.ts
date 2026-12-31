// refractor 3 ships without types; this covers the part used by ./index.ts.
declare module 'refractor/core' {
	export type RefractorNode =
		| { type: 'text'; value: string }
		| {
				type: 'element';
				properties: { className?: string[] };
				children: RefractorNode[];
		  };

	interface Refractor {
		register: (syntax: unknown) => void;
		registered: (name: string) => boolean;
		highlight: (code: string, name: string) => RefractorNode[];
	}

	const refractor: Refractor;
	export default refractor;
}

declare module 'refractor/lang/*' {
	const syntax: unknown;
	export default syntax;
}
