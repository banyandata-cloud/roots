import type {
	AriaAttributes,
	AriaRole,
	ComponentType,
	JSXElementConstructor,
	MouseEvent,
	ReactElement,
} from 'react';
import type { TestIdProps } from '../../../utils';

export type ButtonVariant =
	| 'primary'
	| 'secondary'
	| 'soft'
	| 'outline'
	| 'critical'
	| 'ghost'
	| 'unstyled'
	| 'Soft'
	| 'outlined';
export type ButtonTextSize = 'sm' | 'md';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'auto';
export type ButtonRadius = 'none' | 'default' | 'round' | 'ellipse' | 'pill';

/** Every `aria-*` attribute is forwarded to the button element. */
export interface ButtonProps extends AriaAttributes, TestIdProps {
	className?: string | undefined;
	title?: string | ReactElement<unknown, string | JSXElementConstructor<unknown>>;
	leftComponent?: ComponentType<Record<string, unknown>> | undefined;
	rightComponent?: ComponentType<Record<string, unknown>> | undefined;
	variant?: ButtonVariant;
	size?: ButtonSize;
	radius?: ButtonRadius;
	textSize?: ButtonTextSize;
	disabled?: boolean | undefined;
	id?: string | undefined;
	/** ARIA role, e.g. `tab` for a button inside a custom tablist. */
	role?: AriaRole | undefined;
	type?: 'button' | 'submit' | 'reset';
	onClick?: ((event: MouseEvent<HTMLButtonElement>) => void | Promise<void>) | undefined;
	blurOnClick?: boolean | undefined;
}
