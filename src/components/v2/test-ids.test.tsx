import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import {
	Breadcrumbs,
	Button,
	Checkbox,
	DatePicker,
	Dropdown,
	Link,
	Pagination,
	Radio,
	Table,
	Tabs,
	Tags,
	TextField,
	Toggle,
	type TableCellProps,
} from './index';
import { CodeSnippet } from './code-snippet';
import { RichTextEditor } from './rich-text-editor';
import { getTestId, toTestIdPart } from './utils';

// These ids are a contract with the QA suites of consuming apps: renaming one is a breaking change.

const testIds = (root: ParentNode = document) =>
	[...root.querySelectorAll('[data-testid]')].map((element) =>
		element.getAttribute('data-testid')
	);

const untaggedControls = (root: ParentNode = document) =>
	[...root.querySelectorAll('button, a, input, select, textarea')].filter(
		(element) => !element.hasAttribute('data-testid')
	);

beforeAll(() => {
	Object.defineProperty(window, 'IntersectionObserver', {
		configurable: true,
		writable: true,
		value: class {
			observe() {}
			disconnect() {}
		},
	});
});

describe('test id helpers', () => {
	test('kebab-cases parts', () => {
		expect(toTestIdPart('  Prod DB/01 ')).toBe('prod-db-01');
		expect(toTestIdPart('__all__')).toBe('all');
		expect(toTestIdPart(undefined)).toBe('');
	});

	test('returns undefined without a prefix and keeps the prefix as is', () => {
		expect(getTestId(undefined, 'a')).toBeUndefined();
		expect(getTestId('My_Prefix', 'Row 1', 'x')).toBe('My_Prefix-row-1-x');
	});
});

describe('single controls', () => {
	test('Button forwards the test id, role and aria attributes', () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<Button
				ref={ref}
				title='Go'
				dataTestId='go'
				role='tab'
				aria-label='Go now'
				aria-selected
				aria-pressed={false}
				aria-expanded={false}
				aria-controls='panel'
			/>
		);
		const button = screen.getByTestId('go');

		expect(button).toBe(ref.current);
		expect(button).toHaveAttribute('role', 'tab');
		expect(button).toHaveAccessibleName('Go now');
		expect(button).toHaveAttribute('aria-selected', 'true');
		expect(button).toHaveAttribute('aria-pressed', 'false');
		expect(button).toHaveAttribute('aria-expanded', 'false');
		expect(button).toHaveAttribute('aria-controls', 'panel');
	});

	test('Checkbox, Radio, Toggle and TextField put the test id and label on the input', () => {
		render(
			<>
				<Checkbox dataTestId='checkbox' aria-label='Checkbox name' />
				<Radio dataTestId='radio' aria-label='Radio name' />
				<Toggle dataTestId='toggle' aria-label='Toggle name' />
				<TextField dataTestId='text' aria-label='Text name' />
				<TextField unstyled dataTestId='plain' aria-label='Plain name' />
			</>
		);

		['Checkbox', 'Radio', 'Toggle', 'Text', 'Plain'].forEach((name) => {
			const input = screen.getByTestId(name.toLowerCase());
			expect(input.tagName).toBe('INPUT');
			expect(input).toHaveAccessibleName(`${name} name`);
		});
	});

	test('Radio keeps its error message in the description next to a custom one', () => {
		render(
			<>
				<span id='hint'>Hint</span>
				<Radio dataTestId='radio' error='Required' aria-describedby='hint' />
			</>
		);

		expect(screen.getByTestId('radio')).toHaveAccessibleDescription('Hint Required');
	});

	test('Link and Tag controls', () => {
		render(
			<>
				<Link href='/a' dataTestId='styled'>
					A
				</Link>
				<Link href='/b' variant='unstyled' dataTestId='unstyled'>
					B
				</Link>
				<Tags textField checkbox dataTestId='tag' />
			</>
		);

		expect(screen.getByTestId('styled').tagName).toBe('A');
		expect(screen.getByTestId('unstyled').tagName).toBe('A');
		expect(screen.getByTestId('tag').tagName).toBe('INPUT');
		expect(screen.getByTestId('tag-checkbox')).toBeInTheDocument();
		expect(screen.getByTestId('tag-remove')).toBeInTheDocument();
	});

	test('no test id attribute is rendered when none is given', () => {
		render(
			<>
				<Button title='Go' />
				<Checkbox />
				<Tabs tabs={[{ id: 'a', title: 'A' }]} selectedTab='a' setSelectedTab={() => {}} />
				<Dropdown options={[]} />
			</>
		);

		expect(testIds()).toEqual([]);
	});
});

describe('Dropdown', () => {
	const options = [
		{ value: 'High Risk', label: 'High' },
		{ value: 'low', label: 'Low' },
	];

	test('multi-select tags the trigger, clear button and option checkboxes', () => {
		const onChange = jest.fn();
		render(
			<Dropdown
				variant='multi-select'
				placeholder='Severity'
				options={options}
				selectedValues={['low']}
				onMultiSelectChange={onChange}
				dataTestId='severity'
			/>
		);
		expect(screen.getByTestId('severity-clear')).toHaveAccessibleName('Clear Severity');

		fireEvent.click(screen.getByTestId('severity'));

		expect(screen.getByTestId('severity-option-all')).toHaveAccessibleName('All');
		expect(screen.getByTestId('severity-option-low')).toBeChecked();
		const high = screen.getByTestId('severity-option-high-risk');
		expect(high).toHaveAccessibleName('High');
		expect(untaggedControls()).toEqual([]);

		fireEvent.click(high);
		expect(onChange).toHaveBeenLastCalledWith(['low', 'High Risk']);
	});

	test('single select tags the options themselves', () => {
		const onChange = jest.fn();
		render(
			<Dropdown
				options={options}
				onChange={onChange}
				dataTestId='severity'
				aria-label='Severity'
			/>
		);
		expect(screen.getByTestId('severity')).toHaveAccessibleName('Severity');

		fireEvent.click(screen.getByTestId('severity'));
		fireEvent.click(screen.getByTestId('severity-option-high-risk'));

		expect(onChange).toHaveBeenCalledWith('High Risk');
	});

	test('search tags the main input and every search tag', () => {
		render(
			<Dropdown
				variant='search'
				enableAdvancedSearch
				searchTags={[{ id: 'region', key: 'Region', value: 'eu' }]}
				availableKeys={[{ value: 'owner', label: 'Owner' }]}
				dataTestId='find-search'
				aria-label='Find'
			/>
		);

		expect(screen.getByTestId('find-search')).toHaveAccessibleName('Find');
		expect(screen.getByTestId('find-search-tag-region')).toHaveValue('eu');
		expect(screen.getByTestId('find-search-tag-region-remove')).toBeInTheDocument();
		expect(untaggedControls()).toEqual([]);

		fireEvent.focus(screen.getByTestId('find-search'));
		expect(screen.getByTestId('find-search-key-owner')).toBeInTheDocument();
	});
});

describe('Tabs', () => {
	const tabs = [
		{ id: 'Grid_1', title: '', 'aria-label': 'Grid view' },
		{ id: 'list', title: 'List', dataTestId: 'custom' },
		{
			id: 'more',
			title: 'More',
			dropdown: true,
			dropdownItems: [{ id: 'x', title: 'X' }],
		},
	];

	test.each([undefined, 'minimal'] as const)('type %s', (type) => {
		render(
			<Tabs
				{...(type && { type })}
				tabs={tabs}
				selectedTab='list'
				setSelectedTab={() => {}}
				dataTestId='view'
				aria-label='View mode'
			/>
		);

		expect(testIds()).toEqual(['view-Grid_1', 'custom', 'view-more']);
		expect(screen.getByTestId('view-Grid_1')).toHaveAccessibleName('Grid view');
		expect(
			screen.getByRole(type ? 'tablist' : 'group', { name: 'View mode' })
		).toBeInTheDocument();
	});
});

test('Pagination tags every control', () => {
	const { container } = render(
		<Pagination
			dataTestId='list'
			paginationState={{ totalPages: 4, currentPage: 2, step: 10, totalData: 40 }}
		/>
	);

	expect(testIds(container)).toEqual([
		'list-rows-per-page',
		'list-page-number',
		'list-previous-page',
		'list-next-page',
	]);
	expect(untaggedControls()).toEqual([]);
});

test.each(['text', 'button'] as const)('Breadcrumbs (%s) tags every crumb', (type) => {
	render(
		<Breadcrumbs
			type={type}
			dataTestId='bar'
			crumbs={[
				{ id: 'home', label: 'Home', href: '/' },
				{ id: 'db_1', label: 'Database', href: '/db' },
			]}
		/>
	);

	expect(testIds()).toEqual(['bar-crumb-home', 'bar-crumb-db_1']);
	expect(untaggedControls()).toEqual([]);
});

describe('Table', () => {
	const headerData = [
		{ id: 'name', title: 'Name', sort: true, columnFilter: true, filterOptions: ['A b'] },
	];
	const tableData = [{ id: 'Row/1', name: 'One' }];
	const paginationData = { page: 1, pageSize: 10, totalItems: 40, onPageChange: () => {} };

	test('tags checkboxes, sort, filter and pagination', () => {
		render(
			<Table
				dataTestId='assets'
				uniqueKey='id'
				headerData={headerData}
				tableData={tableData}
				paginationData={paginationData}
				onCheck={() => {}}
			/>
		);
		fireEvent.click(screen.getByTestId('assets-filter-name'));
		fireEvent.click(screen.getByTestId('assets-filter-name-option-a-b'));

		[
			'assets-checkbox-header',
			'assets-checkbox-row-1',
			'assets-sort-name',
			'assets-filter-name-all',
			'assets-filter-name-clear',
			'assets-next-page',
		].forEach((id) => expect(screen.getByTestId(id)).toBeInTheDocument());
		expect(untaggedControls()).toEqual([]);
	});

	test('tags radios', () => {
		render(
			<Table
				dataTestId='assets'
				uniqueKey='id'
				headerData={[{ id: 'name', title: 'Name' }]}
				tableData={tableData}
				onCheck={() => {}}
				checkAsRadio
			/>
		);

		expect(testIds()).toEqual(['assets-radio-header', 'assets-radio-row-1']);
	});

	test('tags the empty state action', () => {
		render(
			<Table dataTestId='assets' headerData={headerData} tableData={[]} onRetry={() => {}} />
		);

		expect(testIds()).toEqual(['assets-empty-action']);
	});

	test('does not pass its prefix to custom cells', () => {
		const received: unknown[] = [];
		const Name = (props: TableCellProps) => {
			received.push(props.dataTestId);
			return <td>custom</td>;
		};
		const cells = { name: Name };
		render(
			<Table
				dataTestId='assets'
				uniqueKey='id'
				headerData={[{ id: 'name', title: 'Name' }]}
				tableData={tableData}
				customCells={{ body: () => cells }}
			/>
		);

		expect(received.length).toBeGreaterThan(0);
		expect(received.every((id) => id === undefined)).toBe(true);
	});
});

describe('DatePicker', () => {
	const value = {
		from: new Date(2024, 8, 2),
		to: new Date(2024, 8, 3),
		timeMode: 'range' as const,
	};

	test.each(['range', 'single'] as const)('%s mode tags every control uniquely', (mode) => {
		render(<DatePicker mode={mode} time defaultValue={value} dataTestId='date' />);
		fireEvent.click(screen.getByTestId('date'));

		[
			'date-previous-year',
			'date-next-month',
			'date-mon-sep-02-2024',
			'date-default-preset',
			'date-24-hour',
			'date-starts-at-hour',
			'date-ends-at-minute',
			'date-cancel',
			'date-apply-dates',
			mode === 'range' ? 'date-clear-start-date' : 'date-time-range',
		].forEach((id) => expect(screen.getByTestId(id)).toBeInTheDocument());
		expect(untaggedControls()).toEqual([]);

		const ids = testIds();
		expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
	});
});

describe('separate entry points', () => {
	test('CodeSnippet tags the block and its copy button', () => {
		render(<CodeSnippet code='{}' copy dataTestId='policy' />);

		expect(testIds()).toEqual(['policy', 'policy-copy']);
	});

	test('RichTextEditor tags the editable area and every toolbar control', () => {
		render(
			<RichTextEditor
				dataTestId='notes'
				defaultContent='<p><span style="color: #ff0000">a</span></p>'
			/>
		);

		expect(untaggedControls()).toEqual([]);
		expect(testIds().sort()).toEqual(
			[
				'notes',
				'notes-align-center',
				'notes-align-left',
				'notes-align-right',
				'notes-bold',
				'notes-clear-colors',
				'notes-highlight-color',
				'notes-italic',
				'notes-link',
				'notes-strike',
				'notes-text-color',
				'notes-text-type',
				'notes-underline',
			].sort()
		);

		fireEvent.click(screen.getByTestId('notes-link'));
		['url', 'apply', 'cancel'].forEach((part) => {
			expect(screen.getByTestId(`notes-link-${part}`)).toBeInTheDocument();
		});
		expect(untaggedControls()).toEqual([]);
	});

	test('render no test ids without a prefix', () => {
		render(
			<>
				<CodeSnippet code='{}' copy />
				<RichTextEditor />
			</>
		);

		expect(testIds()).toEqual([]);
	});
});
