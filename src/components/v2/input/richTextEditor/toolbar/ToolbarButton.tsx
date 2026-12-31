import type { ReactElement, ReactNode } from 'react';
import { Tooltip } from '../../../tooltip';
import { classes } from '../../../utils';
import styles from '../RichTextEditor.module.scss';

interface ToolbarButtonProps {
	label: string;
	children: ReactNode;
	onClick: () => void;
	/** Set for toggles only; exposed as `aria-pressed`. */
	active?: boolean | undefined;
	className?: string | undefined;
	dataTestId?: string | undefined;
}

const ToolbarButton = ({
	label,
	children,
	onClick,
	active,
	className,
	dataTestId,
}: ToolbarButtonProps): ReactElement => (
	<Tooltip content={label}>
		<button
			type='button'
			aria-label={label}
			aria-pressed={active}
			className={classes(styles.item, className)}
			data-testid={dataTestId}
			// Keeps the text selection visible while the button is pressed.
			onMouseDown={(event) => event.preventDefault()}
			onClick={onClick}
		>
			{children}
		</button>
	</Tooltip>
);

export default ToolbarButton;
