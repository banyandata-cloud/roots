import { forwardRef, isValidElement, useEffect, useState, type ForwardedRef } from 'react';
import { classes, getTestId } from '../../utils';
import Checkbox from '../../checkbox/CheckBox';
import { ButtonCloseIcon, SortIcon } from '../../icons';
import TableIconFilter from '../assets/TableIconFilter';
import styles from './TableCell.module.scss';
import type { SortType, TableCellProps } from './types';

const getNextSortState = (currentSort: string): SortType => {
	return {
		default: 'asc',
		asc: 'desc',
		desc: 'default',
	}[currentSort] as SortType;
};

// Single up arrow — same paths as Sort.tsx left arrow
const AscIcon = () => (
	<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16' fill='none'>
		<path d='M8 12L8 4' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
		<path
			d='M5 7L8 4L11 7'
			stroke='currentColor'
			strokeWidth='1.3'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

const DescIcon = () => (
	<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16' fill='none'>
		<path d='M8 4L8 12' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
		<path
			d='M5 9L8 12L11 9'
			stroke='currentColor'
			strokeWidth='1.3'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

const TableCell = forwardRef((props: TableCellProps, ref: ForwardedRef<HTMLTableCellElement>) => {
	const {
		id,
		className,
		size = 'md',
		flexible,
		component1,
		component3,
		type = 'body',
		RootDOM = type === 'header' ? 'th' : 'td',
		attrs,
		radius = 'none',
		style,
		multiLine,
		cellContent,
		cellTitle,
		sticky,
		sort,
		onSort,
		sortValue,
		html,
		columnFilter,
		filterOptions = [],
		onFilter,
		filterValue,
		tabIndex,
		hideColumnLines,
		dataTestId,
	} = props;

	const [sortState, setSortState] = useState<SortType>('default');
	const [filterOpen, setFilterOpen] = useState(false);
	const [selectedFilters, setSelectedFilters] = useState<string[]>(filterValue ?? []);
	const [actionsFocused, setActionsFocused] = useState(false);

	useEffect(() => {
		setSortState(sortValue?.[id] ?? 'default');
	}, [id, sortValue]);

	useEffect(() => {
		if (filterValue) setSelectedFilters(filterValue);
	}, [filterValue]);

	useEffect(() => {
		if (!filterOpen) return;
		const handleClickOutside = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			if (!target.closest('[data-filter-wrapper]')) {
				setFilterOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [filterOpen]);

	const isFilterActive = selectedFilters.length > 0 && filterOptions.length > 0;
	const isSortActive = sortState !== 'default';

	let spanElement = (
		<span
			{...{
				...(cellTitle != null ? { title: cellTitle } : {}),
				className: classes(styles['cell-text'], multiLine ? styles['multi-line'] : ''),
				style,
				'data-elem': 'text',
			}}
		>
			{typeof cellContent === 'string' || isValidElement(cellContent)
				? cellContent
				: JSON.stringify(cellContent)}
		</span>
	);

	if (html) {
		spanElement = (
			<span
				{...{
					className: classes(styles['cell-text'], multiLine ? styles['multi-line'] : ''),
					style,
					'data-elem': 'text',
					dangerouslySetInnerHTML: {
						__html: cellContent as string,
					},
				}}
			/>
		);
	}

	const isCentered = style?.justifyContent === 'center';

	const component3Content =
		type === 'header' && (sort || columnFilter) ? (
			<div
				className={classes(
					styles['header-actions'],
					actionsFocused && styles['header-actions--focused']
				)}
			>
				{sort && (
					<button
						type='button'
						aria-label={`Sort ${cellTitle || id}`}
						data-testid={getTestId(dataTestId, 'sort', id)}
						className={classes(
							styles['icon-btn'],
							styles['sort-btn'],
							isSortActive && styles['sort-btn--active']
						)}
						onFocus={() => setActionsFocused(true)}
						onBlur={() => setActionsFocused(false)}
						onClick={() => {
							const next = getNextSortState(sortState);
							onSort?.(id, next);
							setSortState(next);
						}}
					>
						{sortState === 'default' && (
							<SortIcon className={styles['sort-icon']} position='default' />
						)}
						{sortState === 'asc' && <AscIcon />}
						{sortState === 'desc' && <DescIcon />}
					</button>
				)}
				{columnFilter && (
					<div className={styles['filter-wrapper']} data-filter-wrapper='true'>
						<div className={styles['filter-icon-group']}>
							<button
								type='button'
								aria-label={`Filter ${cellTitle || id}`}
								data-testid={getTestId(dataTestId, 'filter', id)}
								className={classes(
									styles['icon-btn'],
									styles['filter-btn'],
									isFilterActive && styles['filter-btn--active'],
									filterOpen && styles['filter-btn--open']
								)}
								onFocus={() => setActionsFocused(true)}
								onBlur={() => setActionsFocused(false)}
								onClick={() => setFilterOpen((prev) => !prev)}
							>
								<TableIconFilter />
							</button>
							{isFilterActive && (
								<button
									type='button'
									aria-label={`Clear filter ${cellTitle || id}`}
									data-testid={getTestId(dataTestId, 'filter', id, 'clear')}
									className={classes(
										styles['icon-btn'],
										styles['filter-close-btn']
									)}
									onFocus={() => setActionsFocused(true)}
									onBlur={() => setActionsFocused(false)}
									onClick={(e) => {
										e.stopPropagation();
										setSelectedFilters([]);
										onFilter?.(id, []);
										setFilterOpen(false);
									}}
								>
									<ButtonCloseIcon size={16} />
								</button>
							)}
						</div>
						{filterOpen && (
							<div className={styles['filter-dropdown']}>
								<div
									data-selected={selectedFilters.length > 0}
									className={classes(
										styles['filter-option'],
										styles['filter-option-all']
									)}
								>
									<div className={styles['filter-option-row']}>
										<Checkbox
											size='md'
											label='All'
											dataTestId={getTestId(dataTestId, 'filter', id, 'all')}
											indeterminate={
												selectedFilters.length > 0 &&
												selectedFilters.length < filterOptions.length
											}
											checked={
												selectedFilters.length === filterOptions.length
											}
											onChange={() => {
												const next =
													selectedFilters.length === filterOptions.length
														? []
														: filterOptions;
												setSelectedFilters(next);
												onFilter?.(id, next);
											}}
										/>
									</div>
								</div>
								{filterOptions.map((option) => (
									<div
										key={option}
										data-selected={selectedFilters.includes(option)}
										className={styles['filter-option']}
									>
										<div className={styles['filter-option-row']}>
											<Checkbox
												size='md'
												label={option}
												dataTestId={getTestId(
													dataTestId,
													'filter',
													id,
													'option',
													option
												)}
												checked={selectedFilters.includes(option)}
												onChange={() => {
													const next = selectedFilters.includes(option)
														? selectedFilters.filter(
																(o) => o !== option
															)
														: [...selectedFilters, option];
													setSelectedFilters(next);
													onFilter?.(id, next);
												}}
											/>
										</div>
									</div>
								))}
							</div>
						)}
					</div>
				)}
			</div>
		) : (
			component3
		);

	const isHeaderActions = type === 'header' && (sort || columnFilter);

	return (
		<RootDOM
			ref={ref}
			data-elem='base-cell'
			className={classes(
				styles.root,
				styles[size],
				styles[`border-radius-${radius}`],
				flexible && styles.flexible,
				styles[`${type}-cell`],
				styles[`sticky-${String(sticky)}`],
				isHeaderActions && styles.sortable,
				isCentered && styles.centered,
				hideColumnLines && styles['no-column-lines'],
				className
			)}
			style={style}
			tabIndex={tabIndex}
			{...attrs}
		>
			{component1 && <span data-elem='component1'>{component1}</span>}
			<span data-elem='component2'>{spanElement}</span>
			{component3Content && <span data-elem='component3'>{component3Content}</span>}
		</RootDOM>
	);
});

export default TableCell;
