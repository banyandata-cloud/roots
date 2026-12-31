import { useEffect, useRef, type ComponentType, type ReactElement } from 'react';
import { Tooltip } from '../../../tooltip';
import styles from '../RichTextEditor.module.scss';
import { toHexColor } from '../utils';

interface ColorButtonProps {
	label: string;
	/** Drawn in the current colour. */
	Icon: ComponentType<{ color?: string | undefined }>;
	color: string | undefined;
	/** Called for every colour while the picker is dragged. */
	onSelect: (color: string) => void;
	/** Called once the picker is closed. */
	onCommit: () => void;
	dataTestId?: string | undefined;
}

const ColorButton = ({
	label,
	Icon,
	color,
	onSelect,
	onCommit,
	dataTestId,
}: ColorButtonProps): ReactElement => {
	const inputRef = useRef<HTMLInputElement>(null);

	// React's onChange is the native `input` event; only the native `change` event tells that the
	// picker was closed.
	useEffect(() => {
		const input = inputRef.current;
		input?.addEventListener('change', onCommit);
		return () => input?.removeEventListener('change', onCommit);
	}, [onCommit]);

	return (
		<Tooltip content={label}>
			<span className={styles.item}>
				<Icon color={color} />
				<input
					ref={inputRef}
					type='color'
					aria-label={label}
					className={styles.colorInput}
					value={toHexColor(color) ?? '#000000'}
					data-testid={dataTestId}
					onChange={(event) => onSelect(event.target.value)}
				/>
			</span>
		</Tooltip>
	);
};

export default ColorButton;
