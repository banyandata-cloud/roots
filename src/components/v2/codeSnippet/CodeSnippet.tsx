import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { CopyIcon, TickIcon } from '../icons';
import { classes, getTestId } from '../utils';
import styles from './CodeSnippet.module.scss';
import { highlightLines } from './highlight';
import type { CodeSnippetProps } from './types';

const FEEDBACK_MS = 1500;

type CopyStatus = 'idle' | 'copied' | 'failed';

const STATUS_TEXT: Record<CopyStatus, string> = {
	idle: '',
	copied: 'Copied',
	failed: 'Copy failed',
};

interface CopyButtonProps {
	code: string;
	dataTestId?: string | undefined;
}

const CopyButton = ({ code, dataTestId }: CopyButtonProps): ReactElement => {
	const [status, setStatus] = useState<CopyStatus>('idle');

	useEffect(() => {
		if (status === 'idle') return undefined;
		const timer = setTimeout(() => setStatus('idle'), FEEDBACK_MS);
		return () => clearTimeout(timer);
	}, [status]);

	const handleCopy = async () => {
		try {
			// Undefined on insecure (http) origins, rejected when the permission is denied.
			await navigator.clipboard.writeText(code);
			setStatus('copied');
		} catch {
			setStatus('failed');
		}
	};

	return (
		<div className={styles.copy} data-status={status}>
			<span role='status' className={styles.status}>
				{STATUS_TEXT[status]}
			</span>
			<button
				type='button'
				aria-label='Copy code'
				className={styles.copyButton}
				data-testid={dataTestId}
				onClick={handleCopy}
			>
				{status === 'copied' ? <TickIcon /> : <CopyIcon />}
			</button>
		</div>
	);
};

const CodeSnippet = (props: CodeSnippetProps): ReactElement => {
	const {
		code,
		language = 'json',
		copy = false,
		showLineNumbers = false,
		className,
		dataTestId,
		'aria-label': ariaLabel,
	} = props;

	// Callers often pass `JSON.stringify(data)`, which is undefined while the data is missing.
	const source = code ?? '';
	const lines = useMemo(() => highlightLines(source, language), [source, language]);

	return (
		<div className={classes(styles.root, copy && styles.withCopy, className)}>
			<pre
				className={styles.pre}
				data-testid={dataTestId}
				data-language={language}
				role={ariaLabel ? 'group' : undefined}
				aria-label={ariaLabel}
			>
				<code className={classes(styles.code, showLineNumbers && styles.numbered)}>
					{lines.map((line, lineIndex) => (
						// Lines and tokens have no identity of their own, only a position.
						<span key={lineIndex} className={styles.line}>
							{line.map(({ text, types }, tokenIndex) => (
								<span
									key={tokenIndex}
									className={classes(...types.map((type) => styles[type]))}
								>
									{text}
								</span>
							))}
							{lineIndex < lines.length - 1 && '\n'}
						</span>
					))}
				</code>
			</pre>
			{copy && <CopyButton code={source} dataTestId={getTestId(dataTestId, 'copy')} />}
		</div>
	);
};

export default CodeSnippet;
