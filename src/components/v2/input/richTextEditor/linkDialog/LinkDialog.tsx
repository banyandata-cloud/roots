import { useState, type KeyboardEvent, type ReactElement } from 'react';
import { Button } from '../../../buttons';
import { BaseModal } from '../../../modal';
import { getTestId } from '../../../utils';
import { TextField } from '../../textfield';
import styles from '../RichTextEditor.module.scss';
import { toHref } from '../utils';

interface LinkDialogProps {
	open: boolean;
	url: string;
	/** Whether the selection already has a link, which an empty URL then removes. */
	hasLink: boolean;
	onUrlChange: (url: string) => void;
	/** Receives the link target, or null to remove the link. */
	onApply: (href: string | null) => void;
	onClose: () => void;
	dataTestId?: string | undefined;
}

const LinkDialog = ({
	open,
	url,
	hasLink,
	onUrlChange,
	onApply,
	onClose,
	dataTestId,
}: LinkDialogProps): ReactElement => {
	const [invalid, setInvalid] = useState(false);

	const close = () => {
		setInvalid(false);
		onClose();
	};

	const apply = () => {
		const href = toHref(url);
		if (!href && (url.trim() || !hasLink)) {
			setInvalid(true);
			return;
		}
		setInvalid(false);
		onApply(href);
	};

	// Not a <form>: React would bubble its submit event to a form around the editor.
	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.key !== 'Enter') return;
		event.preventDefault();
		apply();
	};

	let helperText = '';
	if (invalid) helperText = 'Enter a valid web address, email or phone link';
	else if (hasLink) helperText = 'Leave empty to remove the link';

	return (
		<BaseModal
			open={open}
			toggle={close}
			// It takes no test id, and Cancel and Escape do the same.
			hideCrossDismiss
			title={hasLink ? 'Edit link' : 'Add link'}
			className={styles.linkDialog}
			renderFooter={
				<div className={styles.linkFooter}>
					<Button
						type='button'
						size='md'
						variant='outlined'
						title='Cancel'
						dataTestId={getTestId(dataTestId, 'link-cancel')}
						onClick={close}
					/>
					<Button
						type='button'
						size='md'
						title='Apply'
						dataTestId={getTestId(dataTestId, 'link-apply')}
						onClick={apply}
					/>
				</div>
			}
		>
			{/* The key handler only adds Enter-to-apply for the field inside. */}
			<div onKeyDown={handleKeyDown}>
				<TextField
					className={styles.linkField ?? ''}
					label='URL'
					placeholder='https://example.com'
					value={url}
					state={invalid ? 'error-filled' : 'default'}
					helperText={helperText}
					leadingIcon={false}
					autoFocus
					autoComplete='off'
					dataTestId={getTestId(dataTestId, 'link-url')}
					onChange={(event) => {
						setInvalid(false);
						onUrlChange(event.target.value);
					}}
				/>
			</div>
		</BaseModal>
	);
};

export default LinkDialog;
