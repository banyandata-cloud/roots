import type { AriaLabelProps, TestIdProps } from '../../../utils';

type Size = 'l' | 's';

export interface ToggleProps extends AriaLabelProps, TestIdProps {
	label?: React.ReactNode;
	checked?: boolean;
	defaultChecked?: boolean;
	onChange?: (event: React.ChangeEvent<HTMLInputElement>, value: boolean) => void;
	className?: string;
	disabled?: boolean;
	size?: Size;
	readonly?: boolean;
}
