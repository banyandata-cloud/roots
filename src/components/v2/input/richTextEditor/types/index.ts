import type { AriaLabelProps, TestIdProps } from '../../../utils';

export type RichTextEditorMenuItem =
	| 'bold'
	| 'italic'
	| 'underline'
	| 'strike'
	| 'color'
	| 'textType'
	| 'align'
	| 'link';

export type RichTextEditorHiddenMenu = Partial<Record<RichTextEditorMenuItem, boolean>>;

/**
 * `dataTestId` and the aria props land on the editable area. The toolbar controls get
 * `<dataTestId>-<control>`, e.g. `<dataTestId>-bold`.
 */
export interface RichTextEditorProps extends AriaLabelProps, TestIdProps {
	/**
	 * HTML shown in the editor. A later change replaces the content, for example when a form loads
	 * or resets. While the user is typing only a change to `''` is applied, so passing the value
	 * from `setContent` back in is safe.
	 * @default ""
	 */
	defaultContent?: string | undefined;
	/** Called with the HTML after every edit by the user. */
	setContent?: ((html: string) => void) | undefined;
	/** @default "Your text here..." */
	placeholder?: string | undefined;
	/** Toolbar groups to leave out, e.g. `{ align: true, link: true }`. */
	hiddenMenu?: RichTextEditorHiddenMenu | undefined;
	/** When false the content is read-only and the toolbar is not shown. */
	editable?: boolean | undefined;
	className?: string | undefined;
}
