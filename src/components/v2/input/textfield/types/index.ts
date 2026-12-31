import React from 'react';
import type { AriaLabelProps, TestIdProps } from '../../../utils';

export interface DropdownOption {
	value: string;
	label: string;
	icon?: React.ComponentType<any> | undefined;
}

export interface TextFieldProps extends AriaLabelProps, TestIdProps {
	// Content props
	label?: string;
	placeholder?: string;
	helperText?: string;
	value?: string;
	defaultValue?: string;

	// State props
	state?:
		| 'default'
		| 'filled'
		| 'active-typing'
		| 'filled-focus'
		| 'error-focus'
		| 'error-filled'
		| 'warning'
		| 'disable';
	size?: 'sm' | 'md';
	type?:
		| 'default'
		| 'leading-text'
		| 'trailing-button'
		| 'leading-dropdown'
		| 'trailing-dropdown';

	// Control props
	required?: boolean;
	disabled?: boolean;

	// Icon props
	leadingIcon?: boolean;
	leadingIconComponent?: React.ComponentType<{ className?: string }>;
	leadingText?: string;
	trailingButton?: boolean;
	trailingButtonText?: string;
	trailingButtonIcon?: boolean;
	trailingButtonIconComponent?: React.ComponentType<Record<string, unknown>>;
	helpIcon?: boolean;
	helpText?: string; // Tooltip content for help icon beside label
	rightIcon?: React.ComponentType<{ className?: string }>; // Right icon component

	// Dropdown props
	leadingDropdown?: boolean;
	leadingDropdownOptions?: DropdownOption[];
	leadingDropdownValue?: string;
	leadingDropdownDefaultValue?: string;
	leadingDropdownPlaceholder?: string;
	trailingDropdown?: boolean;
	trailingDropdownOptions?: DropdownOption[];
	trailingDropdownValue?: string;
	trailingDropdownDefaultValue?: string;
	trailingDropdownPlaceholder?: string;

	// Event handlers
	onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
	onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
	trailingButtonOnClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
	onLeadingDropdownChange?: (value: string) => void;
	onTrailingDropdownChange?: (value: string) => void;

	// Standard HTML input props
	className?: string;
	id?: string;
	name?: string;
	autoComplete?: string;
	autoFocus?: boolean;
	readOnly?: boolean;

	// Styling props
	unstyled?: boolean;
}
