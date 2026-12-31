import type { ReactElement } from 'react';
import { classes } from '../../utils';
import { useDatePickerTestId } from '../testId';
import styles from './PresetItem.module.scss';
import type { PresetItemProps } from './types';

/** C2 Preset item: selects a preset or recent custom date for the draft. */
const PresetItem = (props: PresetItemProps): ReactElement => {
	const { label, selected = false, variant = 'default', onClick } = props;
	const getControlTestId = useDatePickerTestId();

	return (
		<button
			type='button'
			className={classes(
				styles.root,
				variant === 'recent' && styles.recent,
				selected && styles.selected
			)}
			aria-pressed={selected}
			data-testid={getControlTestId(label)}
			onClick={onClick}
		>
			{label}
		</button>
	);
};

export default PresetItem;
