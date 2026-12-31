import type { ChangeEvent, ReactNode } from 'react';
import type { AriaLabelProps, TestIdProps } from '../../utils';

export type CheckboxSize = 'sm' | 'md' | 'lg' | 'xlg' | 'table';
export type CheckboxState =
	| 'default'
	| 'hover'
	| 'focus'
	| 'disabled'
	| 'readOnly'
	| 'error'
	| 'warning';
export type CheckboxValue = 'checked' | 'unchecked' | 'indeterminate';

export interface CheckboxProps extends AriaLabelProps, TestIdProps {
	className?: string | undefined;
	size?: CheckboxSize;
	checked?: boolean;
	defaultChecked?: boolean;
	indeterminate?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	error?: boolean;
	warning?: boolean;
	label?: ReactNode | undefined;
	subLabel?: ReactNode | undefined;
	errorMessage?: ReactNode | undefined;
	id?: string | undefined;
	name?: string | undefined;
	onChange?: (event: ChangeEvent<HTMLInputElement>) => void | undefined;
}
