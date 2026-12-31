import type { TestIdProps } from '../../utils';

/** `dataTestId` lands on the code block; the copy button gets `<dataTestId>-copy`. */
export interface CodeSnippetProps extends TestIdProps {
	/** Source shown in the block. */
	code: string;
	/**
	 * Language name or alias, e.g. `json`, `yaml`, `shell`, `html`, `hcl`. Unknown languages are
	 * shown without highlighting.
	 * @default "json"
	 */
	language?: string | undefined;
	/** Shows a button that copies `code`. */
	copy?: boolean | undefined;
	/** Shows line numbers. They are not selectable, so they never end up in copied text. */
	showLineNumbers?: boolean | undefined;
	className?: string | undefined;
	/** Accessible name of the code block. */
	'aria-label'?: string | undefined;
}
