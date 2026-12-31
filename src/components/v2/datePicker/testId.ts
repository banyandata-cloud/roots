import { createContext, useContext } from 'react';
import { getTestId } from '../utils';

/** The picker's `dataTestId`; saves threading a prop through every control in the popover. */
export const DatePickerTestIdContext = createContext<string | undefined>(undefined);

/** Returns a builder for `<dataTestId>-<name>`, where name is the control's visible label. */
export const useDatePickerTestId = () => {
	const prefix = useContext(DatePickerTestIdContext);
	return (...parts: unknown[]) => getTestId(prefix, ...parts);
};
