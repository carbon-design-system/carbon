/**
 * Copyright IBM Corp. 2022, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import '@testing-library/jest-dom/jest-globals';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { act, type ReactElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import DataTable, {
  Table,
  TableBatchAction,
  TableBatchActions,
  TableBody,
  TableCell,
  TableContainer,
  TableExpandHeader,
  TableExpandRow,
  TableExpandedRow,
  TableHead,
  TableHeader,
  TableRow,
  TableSelectAll,
  TableSelectRow,
  TableToolbar,
  TableToolbarAction,
  TableToolbarContent,
  TableToolbarMenu,
  TableToolbarSearch,
  type DataTableProps,
  type DataTableRenderProps,
} from '../';
import Button from '../../Button';

type DataTableTestRow = {
  id: string;
  fieldA?: string;
  fieldB?: string;
  fieldC?: string;
  fieldD?: string;
};

type TableRenderProps = DataTableRenderProps<
  DataTableTestRow,
  [string, string]
>;

type TableRender = (renderProps: TableRenderProps) => ReactElement;

type MockProps = Omit<
  DataTableProps<DataTableTestRow, [string, string]>,
  'render'
> & {
  render: jest.Mock<TableRender>;
};

const getLastCallFor = (mocker: jest.Mock<TableRender>) => {
  const lastCall = mocker.mock.calls.at(-1);
  if (!lastCall) {
    throw new Error('Expected the DataTable render callback to be called.');
  }

  return lastCall;
};

const onSelectAllFn = jest.fn();

const rows = [
  {
    id: 'b',
    fieldA: 'Field 2:A',
    fieldB: 'Field 2:B',
  },
  {
    id: 'a',
    fieldA: 'Field 1:A',
    fieldB: 'Field 1:B',
  },
  {
    id: 'c',
    fieldA: 'Field 3:A',
    fieldB: 'Field 3:B',
  },
];

describe('DataTable', () => {
  let mockProps: MockProps;

  beforeEach(() => {
    mockProps = {
      rows,
      headers: [
        {
          key: 'fieldA',
          header: 'Field A',
        },
        {
          key: 'fieldB',
          header: 'Field B',
        },
      ],
      locale: 'en',
      render: jest.fn(
        ({
          rows,
          headers,
          getHeaderProps,
          onInputChange,
          getBatchActionProps,
          getTableProps,
          getTableContainerProps,
          getCellProps,
          getRowProps,
        }) => (
          <TableContainer
            title="DataTable with toolbar"
            data-testid="test-id"
            {...getTableContainerProps()}>
            <TableToolbar>
              <TableBatchActions {...getBatchActionProps()}>
                <TableBatchAction onClick={jest.fn()}>Ghost</TableBatchAction>
                <TableBatchAction onClick={jest.fn()}>Ghost</TableBatchAction>
                <TableBatchAction onClick={jest.fn()}>Ghost</TableBatchAction>
              </TableBatchActions>
              <TableToolbarContent>
                <TableToolbarSearch
                  persistent
                  onChange={onInputChange}
                  id="custom-id"
                />
                <TableToolbarMenu iconDescription="Settings">
                  <TableToolbarAction onClick={jest.fn()}>
                    Action 1
                  </TableToolbarAction>
                  <TableToolbarAction onClick={jest.fn()}>
                    Action 2
                  </TableToolbarAction>
                  <TableToolbarAction onClick={jest.fn()}>
                    Action 3
                  </TableToolbarAction>
                </TableToolbarMenu>
                <Button onClick={jest.fn()} size="sm" kind="primary">
                  Add new
                </Button>
              </TableToolbarContent>
            </TableToolbar>
            <Table {...getTableProps()}>
              <TableHead>
                <TableRow>
                  {headers.map((header) => (
                    <TableHeader
                      {...getHeaderProps({ header })}
                      key={header.key}>
                      {header.header}
                    </TableHeader>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow {...getRowProps({ row })} key={row.id}>
                    {row.cells.map((cell) => (
                      <TableCell {...getCellProps({ cell })} key={cell.id}>
                        {cell.value}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      ),
    };
  });

  describe('renders as expected - Component API', () => {
    it('should spread extra props onto outermost element', () => {
      const { container } = render(<DataTable {...mockProps} />);

      expect(container.firstChild).toHaveAttribute('data-testid', 'test-id');
    });

    it('should render and match snapshot', () => {
      const { container } = render(<DataTable {...mockProps} />);
      expect(container).toMatchSnapshot();
    });

    it('should associate data cells with their column headers', () => {
      render(<DataTable {...mockProps} />);

      const [firstHeader, secondHeader] = screen.getAllByRole('columnheader');
      const cells = screen.getAllByRole('cell');

      expect(firstHeader).toHaveAttribute(
        'id',
        expect.stringMatching(/^data-table-\d+__header-fieldA$/)
      );
      expect(secondHeader).toHaveAttribute(
        'id',
        expect.stringMatching(/^data-table-\d+__header-fieldB$/)
      );
      expect(cells[0]).toHaveAttribute('headers', firstHeader.id);
      expect(cells[1]).toHaveAttribute('headers', secondHeader.id);
      expect(cells[2]).toHaveAttribute('headers', firstHeader.id);
      expect(cells[3]).toHaveAttribute('headers', secondHeader.id);
    });

    it('should preserve custom header and cell associations', () => {
      const { render: _render, ...props } = mockProps;

      render(
        <DataTable {...props}>
          {({ getCellProps, getHeaderProps, getTableProps, headers, rows }) => (
            <Table {...getTableProps()}>
              <TableHead>
                <TableRow>
                  {headers.map((header) => (
                    <TableHeader
                      {...getHeaderProps({
                        header,
                        id: `custom-header-${header.key}`,
                      })}
                      key={header.key}>
                      {header.header}
                    </TableHeader>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.cells.map((cell) => (
                      <TableCell
                        {...getCellProps({
                          cell,
                          headers: `custom-headers-${cell.info.header}`,
                        })}
                        key={cell.id}>
                        {cell.value}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DataTable>
      );

      const [firstHeader, secondHeader] = screen.getAllByRole('columnheader');
      const cells = screen.getAllByRole('cell');

      expect(firstHeader).toHaveAttribute('id', 'custom-header-fieldA');
      expect(secondHeader).toHaveAttribute('id', 'custom-header-fieldB');
      expect(cells[0]).toHaveAttribute('headers', 'custom-headers-fieldA');
      expect(cells[1]).toHaveAttribute('headers', 'custom-headers-fieldB');
    });
  });

  describe('behaves as expected', () => {
    describe('sorting', () => {
      it('should sort a row by a header when a header is clicked', async () => {
        render(<DataTable isSortable={true} {...mockProps} />);
        const header = within(screen.getAllByRole('columnheader')[0]).getByRole(
          'button'
        );
        const cells = () => {
          return screen.getAllByRole('cell').map((cell) => {
            return cell.textContent;
          });
        };

        expect(cells()).toEqual([
          'Field 2:A',
          'Field 2:B',
          'Field 1:A',
          'Field 1:B',
          'Field 3:A',
          'Field 3:B',
        ]);

        // Click to sort rows by Field A in ascending order
        await userEvent.click(header);
        expect(cells()).toEqual([
          'Field 1:A',
          'Field 1:B',
          'Field 2:A',
          'Field 2:B',
          'Field 3:A',
          'Field 3:B',
        ]);

        // Click to sort rows by Field A in descending order
        await userEvent.click(header);
        expect(cells()).toEqual([
          'Field 3:A',
          'Field 3:B',
          'Field 2:A',
          'Field 2:B',
          'Field 1:A',
          'Field 1:B',
        ]);

        // Click to unsort rows by Field A in descending order
        await userEvent.click(header);
        expect(cells()).toEqual([
          'Field 2:A',
          'Field 2:B',
          'Field 1:A',
          'Field 1:B',
          'Field 3:A',
          'Field 3:B',
        ]);
      });

      it('should resolve isSortable from header, override, and table defaults', () => {
        const headersWithSort = [
          { key: 'princess', header: 'Princess', isSortable: false },
          { key: 'peach', header: 'Peach' },
        ];
        const { render: _render, ...baseProps } = mockProps;

        render(
          <DataTable {...baseProps} headers={headersWithSort} isSortable={true}>
            {({ headers, getHeaderProps }) => {
              const firstDefault = getHeaderProps({ header: headers[0] });
              const secondDefault = getHeaderProps({ header: headers[1] });
              const firstOverride = getHeaderProps({
                header: headers[0],
                isSortable: true,
              });

              return (
                <div>
                  <span
                    data-testid="first-default"
                    data-issortable={firstDefault.isSortable}
                  />
                  <span
                    data-testid="second-default"
                    data-issortable={secondDefault.isSortable}
                  />
                  <span
                    data-testid="first-override"
                    data-issortable={firstOverride.isSortable}
                  />
                </div>
              );
            }}
          </DataTable>
        );

        expect(screen.getByTestId('first-default')).toHaveAttribute(
          'data-issortable',
          'false'
        );
        expect(screen.getByTestId('second-default')).toHaveAttribute(
          'data-issortable',
          'true'
        );
        expect(screen.getByTestId('first-override')).toHaveAttribute(
          'data-issortable',
          'true'
        );
      });

      it('should re-sort new row props by the current sort state', async () => {
        const { rerender } = render(
          <DataTable isSortable={true} {...mockProps} />
        );
        const header = within(screen.getAllByRole('columnheader')[0]).getByRole(
          'button'
        );

        const cells = () => {
          return screen.getAllByRole('cell').map((cell) => {
            return cell.textContent;
          });
        };

        // Click to sort rows by Field A in ascending order
        await userEvent.click(header);
        expect(cells()).toEqual([
          'Field 1:A',
          'Field 1:B',
          'Field 2:A',
          'Field 2:B',
          'Field 3:A',
          'Field 3:B',
        ]);

        rerender(<DataTable isSortable={true} {...mockProps} />);
        expect(cells()).toEqual([
          'Field 1:A',
          'Field 1:B',
          'Field 2:A',
          'Field 2:B',
          'Field 3:A',
          'Field 3:B',
        ]);
      });

      it('should reset to ASC ordering when another header is clicked', async () => {
        render(<DataTable isSortable={true} {...mockProps} />);

        const firstHeader = () => screen.getAllByRole('columnheader')[0];
        const secondHeader = () => screen.getAllByRole('columnheader')[1];
        const firstHeaderButton = within(firstHeader()).getByRole('button');
        const secondHeaderButton = within(secondHeader()).getByRole('button');

        expect(firstHeader()).toHaveTextContent('ascending');

        await userEvent.click(firstHeaderButton);
        expect(firstHeader()).toHaveTextContent('descending');

        await userEvent.click(firstHeaderButton);
        expect(firstHeader()).toHaveTextContent('unsort');

        await userEvent.click(secondHeaderButton);
        // After clicking the second header once, the table will now be
        // sorted ascending based on that header, which means the button
        // should now be in a state where clicking _again_ will sort it
        // "descending" via that header:
        expect(secondHeader()).toHaveTextContent('descending');
      });
    });

    describe('filtering', () => {
      it('should filter rows by the given input', async () => {
        render(<DataTable isSortable={true} {...mockProps} />);
        const filterInput = screen.getByRole('searchbox');

        // +1 for the header row
        expect(screen.getAllByRole('row').length).toBe(
          mockProps.rows.length + 1
        );

        await userEvent.type(filterInput, 'Field 1');

        expect(mockProps.render).toHaveBeenCalledWith(
          expect.objectContaining({
            rows: [
              expect.objectContaining({
                id: 'a',
              }),
            ],
          })
        );
      });
    });

    describe('selection', () => {
      let mockProps: MockProps;
      let spy: ReturnType<typeof jest.spyOn>;

      beforeEach(() => {
        // v12 TODO: Remove the mock of console.warn once we remove ariaLabel from DataTable
        spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
        mockProps = {
          rows: [
            {
              id: 'b',
              fieldA: 'Field 2:A',
              fieldB: 'Field 2:B',
            },
            {
              id: 'a',
              fieldA: 'Field 1:A',
              fieldB: 'Field 1:B',
            },
            {
              id: 'c',
              fieldA: 'Field 3:A',
              fieldB: 'Field 3:B',
            },
          ],
          headers: [
            {
              key: 'fieldA',
              header: 'Field A',
            },
            {
              key: 'fieldB',
              header: 'Field B',
            },
          ],
          locale: 'en',
          render: jest.fn(
            ({
              rows,
              headers,
              getHeaderProps,
              getSelectionProps,
              getBatchActionProps,
              onInputChange,
              getCellProps,
              getRowProps,
            }) => (
              <TableContainer title="DataTable with selection">
                <TableToolbar>
                  <TableBatchActions
                    {...getBatchActionProps({
                      onSelectAll: onSelectAllFn,
                    })}>
                    <TableBatchAction onClick={jest.fn()}>
                      Ghost
                    </TableBatchAction>
                    <TableBatchAction onClick={jest.fn()}>
                      Ghost
                    </TableBatchAction>
                    <TableBatchAction onClick={jest.fn()}>
                      Ghost
                    </TableBatchAction>
                  </TableBatchActions>
                  <TableToolbarContent>
                    <TableToolbarSearch
                      persistent
                      onChange={onInputChange}
                      id="custom-id"
                    />
                    <TableToolbarMenu iconDescription="Settings">
                      <TableToolbarAction onClick={jest.fn()}>
                        Action 1
                      </TableToolbarAction>
                      <TableToolbarAction onClick={jest.fn()}>
                        Action 2
                      </TableToolbarAction>
                      <TableToolbarAction onClick={jest.fn()}>
                        Action 3
                      </TableToolbarAction>
                    </TableToolbarMenu>
                    <Button onClick={jest.fn()} size="sm" kind="primary">
                      Add new
                    </Button>
                  </TableToolbarContent>
                </TableToolbar>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableSelectAll {...getSelectionProps()} />
                      {headers.map((header) => (
                        <TableHeader
                          {...getHeaderProps({ header })}
                          key={header.key}>
                          {header.header}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow {...getRowProps({ row })} key={row.id}>
                        <TableSelectRow {...getSelectionProps({ row })} />
                        {row.cells.map((cell) => (
                          <TableCell {...getCellProps({ cell })} key={cell.id}>
                            {cell.value}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          ),
        };
      });

      afterEach(() => {
        spy.mockRestore();
      });

      it('should render and match snapshot', () => {
        const { container } = render(<DataTable {...mockProps} />);
        expect(container).toMatchSnapshot();
      });

      it('should have select-all default to un-checked if no rows are present', () => {
        render(<DataTable {...mockProps} rows={[]} />);
        expect(screen.getAllByRole('checkbox')[0]).not.toBeChecked();
      });

      it('should select all rows if a user interacts with select all', async () => {
        render(<DataTable {...mockProps} />);
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];
        expect(selectAllCheckbox).not.toBeChecked();

        await userEvent.click(selectAllCheckbox);

        expect(selectAllCheckbox).toBeChecked();

        const { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(mockProps.rows.length);
      });

      it('should select a specific row when a user interacts with select row', async () => {
        render(<DataTable {...mockProps} />);
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];
        const firstRowCheckbox = screen.getAllByRole('checkbox')[1];

        expect(selectAllCheckbox).not.toBeChecked();
        expect(firstRowCheckbox).not.toBeChecked();

        await userEvent.click(firstRowCheckbox);

        expect(firstRowCheckbox).toBeChecked();
        expect(selectAllCheckbox).toBePartiallyChecked();

        const { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(1);
      });

      it('should deselect all rows when batch action cancel is invoked', async () => {
        render(<DataTable {...mockProps} />);
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];

        await userEvent.click(selectAllCheckbox);
        expect(selectAllCheckbox).toBeChecked();

        const { getBatchActionProps } = getLastCallFor(mockProps.render)[0];
        expect(getBatchActionProps().shouldShowBatchActions).toBe(true);

        const cancelButton = await screen.findByText('Cancel');
        await userEvent.click(cancelButton);

        expect(selectAllCheckbox).not.toBeChecked();
        const { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(0);
      });

      it('should call the onSelectAll prop if supplied to TableBatchAction component', async () => {
        render(<DataTable {...mockProps} />);
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];

        await userEvent.click(selectAllCheckbox);
        expect(selectAllCheckbox).toBeChecked();

        const selectAllButton = screen.getByText(`Select all (${rows.length})`);
        await userEvent.click(selectAllButton);
        expect(onSelectAllFn).toHaveBeenCalledTimes(1);
      });
    });

    describe('selection with filtering', () => {
      let mockProps: MockProps;

      beforeEach(() => {
        mockProps = {
          rows: [
            {
              id: 'b',
              fieldA: 'Field 2:A',
              fieldB: 'Field 2:B',
            },
            {
              id: 'a',
              fieldA: 'Field 1:A',
              fieldB: 'Field 1:B',
            },
            {
              id: 'c',
              fieldA: 'Field 3:A',
              fieldB: 'Field 3:B',
            },
          ],
          headers: [
            {
              key: 'fieldA',
              header: 'Field A',
            },
            {
              key: 'fieldB',
              header: 'Field B',
            },
          ],
          locale: 'en',
          render: jest.fn(
            ({
              rows,
              headers,
              getHeaderProps,
              getSelectionProps,
              onInputChange,
              getCellProps,
              getRowProps,
            }) => (
              <TableContainer title="DataTable with selection">
                <TableToolbar>
                  <TableToolbarContent>
                    <TableToolbarSearch
                      persistent
                      onChange={onInputChange}
                      id="custom-id"
                    />
                    <TableToolbarMenu iconDescription="Settings">
                      <TableToolbarAction onClick={jest.fn()}>
                        Action 1
                      </TableToolbarAction>
                      <TableToolbarAction onClick={jest.fn()}>
                        Action 2
                      </TableToolbarAction>
                      <TableToolbarAction onClick={jest.fn()}>
                        Action 3
                      </TableToolbarAction>
                    </TableToolbarMenu>
                    <Button onClick={jest.fn()} size="sm" kind="primary">
                      Add new
                    </Button>
                  </TableToolbarContent>
                </TableToolbar>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableSelectAll {...getSelectionProps()} />
                      {headers.map((header) => (
                        <TableHeader
                          {...getHeaderProps({ header })}
                          key={header.key}>
                          {header.header}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow {...getRowProps({ row })} key={row.id}>
                        <TableSelectRow {...getSelectionProps({ row })} />
                        {row.cells.map((cell) => (
                          <TableCell {...getCellProps({ cell })} key={cell.id}>
                            {cell.value}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          ),
        };
      });

      it('should only select all from filtered items', async () => {
        render(<DataTable {...mockProps} />);

        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];
        const firstRowCheckbox = () => screen.getAllByRole('checkbox')[1];
        const filterInput = screen.getByRole('searchbox');

        expect(selectAllCheckbox).not.toBeChecked();

        await userEvent.type(filterInput, 'Field 1');
        await userEvent.click(firstRowCheckbox());
        await userEvent.clear(filterInput);

        expect(selectAllCheckbox).toBePartiallyChecked();

        let { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(1);

        await userEvent.click(selectAllCheckbox);

        selectedRows = getLastCallFor(mockProps.render)[0].selectedRows;
        expect(selectedRows.length).toBe(0);
      });

      it('should only select rows that are not disabled even when filtered', async () => {
        const nextRows = [
          ...mockProps.rows.map((row) => ({ ...row })),
          {
            id: 'd',
            fieldA: 'Field 3:A',
            fieldB: 'Field 3:B',
            disabled: true,
          },
        ];
        render(<DataTable {...mockProps} rows={nextRows} />);

        const filterInput = screen.getByRole('searchbox');
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];

        await userEvent.type(filterInput, 'Field 3');
        await userEvent.click(selectAllCheckbox);

        const { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(1);

        expect(selectAllCheckbox).toBePartiallyChecked();
      });

      it('does not select a row if they are all disabled', async () => {
        const nextRows = [
          ...mockProps.rows.map((row) => ({ ...row, disabled: true })),
        ];
        render(<DataTable {...mockProps} rows={nextRows} />);
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];

        await userEvent.click(selectAllCheckbox);

        expect(selectAllCheckbox).not.toBePartiallyChecked();
        expect(selectAllCheckbox).not.toBeChecked();

        const filterInput = screen.getByRole('searchbox');

        await userEvent.type(filterInput, 'Field 3');
        await userEvent.click(selectAllCheckbox);

        const { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(0);
      });
    });

    describe('selection -- radio buttons', () => {
      let mockProps: MockProps;

      beforeEach(() => {
        mockProps = {
          rows: [
            {
              id: 'b',
              fieldA: 'Field 2:A',
              fieldB: 'Field 2:B',
            },
            {
              id: 'a',
              fieldA: 'Field 1:A',
              fieldB: 'Field 1:B',
            },
            {
              id: 'c',
              fieldA: 'Field 3:A',
              fieldB: 'Field 3:B',
            },
          ],
          headers: [
            {
              key: 'fieldA',
              header: 'Field A',
            },
            {
              key: 'fieldB',
              header: 'Field B',
            },
          ],
          locale: 'en',
          radio: true,
          render: jest.fn(
            ({
              rows,
              headers,
              getHeaderProps,
              getSelectionProps,
              getCellProps,
              getRowProps,
            }) => (
              <TableContainer title="DataTable with selection">
                <Table>
                  <TableHead>
                    <TableRow>
                      {headers.map((header) => (
                        <TableHeader
                          {...getHeaderProps({ header })}
                          key={header.key}>
                          {header.header}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow {...getRowProps({ row })} key={row.id}>
                        <TableSelectRow {...getSelectionProps({ row })} />
                        {row.cells.map((cell) => (
                          <TableCell {...getCellProps({ cell })} key={cell.id}>
                            {cell.value}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          ),
        };
      });

      it('should render', () => {
        const { container } = render(<DataTable {...mockProps} />);
        expect(container).toMatchSnapshot();
      });

      it('should not have select-all checkbox', () => {
        const { container } = render(<DataTable {...mockProps} />);
        expect(screen.queryAllByRole('checkbox').length).toBe(0);
        expect(container).toMatchSnapshot();
      });

      it('should select a specific row when a user interacts with select row', async () => {
        render(<DataTable {...mockProps} />);
        const radioButton = screen.getAllByRole('radio')[0];

        expect(radioButton).not.toBeChecked();

        await userEvent.click(radioButton);
        expect(radioButton).toBeChecked();

        const { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(1);
      });

      it('should deselect all other rows when a row is selected', async () => {
        render(<DataTable {...mockProps} />);
        const radioButtonOne = screen.getAllByRole('radio')[0];
        const radioButtonTwo = screen.getAllByRole('radio')[1];

        expect(radioButtonOne).not.toBeChecked();

        await userEvent.click(radioButtonOne);

        expect(radioButtonOne).toBeChecked();
        expect(radioButtonTwo).not.toBeChecked();

        await userEvent.click(radioButtonTwo);
        expect(radioButtonOne).not.toBeChecked();
        expect(radioButtonTwo).toBeChecked();

        const { selectedRows } = getLastCallFor(mockProps.render)[0];
        expect(selectedRows.length).toBe(1);
      });
    });

    describe('updates properly when passed new props', () => {
      let mockProps: MockProps;

      beforeEach(() => {
        mockProps = {
          rows: [
            {
              id: 'b',
              fieldA: 'Field 2:A',
              fieldB: 'Field 2:B',
            },
            {
              id: 'a',
              fieldA: 'Field 1:A',
              fieldB: 'Field 1:B',
            },
            {
              id: 'c',
              fieldA: 'Field 3:A',
              fieldB: 'Field 3:B',
            },
          ],
          headers: [
            {
              key: 'fieldA',
              header: 'Field A',
            },
            {
              key: 'fieldB',
              header: 'Field B',
            },
          ],
          locale: 'en',
          render: jest.fn(
            ({
              rows,
              headers,
              getHeaderProps,
              getExpandHeaderProps,
              getSelectionProps,
              getBatchActionProps,
              getRowProps,
              getExpandedRowProps,
              onInputChange,
              getCellProps,
            }) => (
              <TableContainer title="container">
                <TableToolbar>
                  <TableBatchActions {...getBatchActionProps()}>
                    <TableBatchAction onClick={jest.fn()}>
                      Ghost
                    </TableBatchAction>
                  </TableBatchActions>
                  <TableToolbarSearch onChange={onInputChange} />
                </TableToolbar>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableExpandHeader {...getExpandHeaderProps()} />
                      <TableSelectAll {...getSelectionProps()} />
                      {headers.map((header) => (
                        <TableHeader
                          {...getHeaderProps({ header })}
                          key={header.key}>
                          {header.header}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <React.Fragment key={row.id}>
                        <TableExpandRow {...getRowProps({ row })}>
                          <TableSelectRow {...getSelectionProps({ row })} />
                          {row.cells.map((cell) => (
                            <TableCell
                              {...getCellProps({ cell })}
                              key={cell.id}>
                              {cell.value}
                            </TableCell>
                          ))}
                        </TableExpandRow>
                        {row.isExpanded && (
                          <TableExpandedRow
                            {...getExpandedRowProps({ row })}
                            colSpan={headers.length + 3}>
                            <h1>Expandable row content</h1>
                            <p>Description here</p>
                          </TableExpandedRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          ),
        };
      });

      it('should add additional rows when receiving new props', () => {
        const { rerender } = render(<DataTable {...mockProps} />);
        const args = mockProps.render.mock.calls[0][0];

        expect(args.rows.length).toEqual(mockProps.rows.length);

        const nextRows = [
          ...mockProps.rows,
          {
            id: 'd',
            fieldA: 'Field 4:A',
            fieldB: 'Field 4:B',
          },
        ];

        rerender(<DataTable {...mockProps} rows={nextRows} />);

        const nextArgs = getLastCallFor(mockProps.render)[0];
        expect(nextArgs.rows.length).toBe(nextRows.length);
        expect(nextArgs.rows.map((row) => row.id)).toEqual([
          'b',
          'a',
          'c',
          'd',
        ]);
      });

      it('should add additional headers when receiving new props', () => {
        const { rerender } = render(<DataTable {...mockProps} />);
        const args = mockProps.render.mock.calls[0][0];

        expect(args.headers).toEqual(mockProps.headers);

        const nextProps = {
          rows: mockProps.rows.map((row) => ({
            ...row,
            fieldC: 'Field X:C',
          })),
          headers: [
            ...mockProps.headers,
            {
              key: 'fieldC',
              header: 'Field C',
            },
          ],
        };

        rerender(<DataTable {...mockProps} {...nextProps} />);

        const nextArgs = getLastCallFor(mockProps.render)[0];
        expect(nextArgs.headers).toEqual(nextProps.headers);
      });

      it('should keep batch action after adding rows, as long as some existing rows are selected', async () => {
        const { rerender } = render(<DataTable {...mockProps} />);
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];
        await userEvent.click(selectAllCheckbox);

        const nextRows = [
          ...mockProps.rows.map((row) => ({ ...row, isSelected: true })),
          {
            id: 'd',
            fieldA: 'Field 4:A',
            fieldB: 'Field 4:B',
            isSelected: false,
          },
        ];

        rerender(<DataTable {...mockProps} rows={nextRows} />);

        expect(selectAllCheckbox).not.toBeChecked();
        const { getBatchActionProps, selectedRows } = getLastCallFor(
          mockProps.render
        )[0];
        expect(getBatchActionProps().shouldShowBatchActions).toBe(true);
        expect(selectedRows.length).toBe(3);
      });

      it('should keep selected all state after adding rows, as long as all existing rows and new row are selected', async () => {
        const { rerender } = render(<DataTable {...mockProps} />);
        const selectAllCheckbox = screen.getAllByRole('checkbox')[0];
        await userEvent.click(selectAllCheckbox);

        const nextRows = [
          ...mockProps.rows,
          {
            id: 'd',
            fieldA: 'Field 4:A',
            fieldB: 'Field 4:B',
          },
        ];

        rerender(<DataTable {...mockProps} rows={nextRows} />);

        const { getBatchActionProps, selectedRows } = getLastCallFor(
          mockProps.render
        )[0];
        expect(getBatchActionProps().shouldShowBatchActions).toBe(true);
        expect(selectedRows.length).toBe(3);
      });

      it('should clear selection state when selected rows are removed', () => {
        const renderSpy = jest.fn<TableRender>(() => <></>);
        const { rerender } = render(
          <DataTable
            rows={mockProps.rows}
            headers={mockProps.headers}
            render={renderSpy}
          />
        );

        act(() => {
          getLastCallFor(renderSpy)[0].selectRow('b');
        });

        let { getBatchActionProps, selectedRows } =
          getLastCallFor(renderSpy)[0];
        expect(getBatchActionProps().shouldShowBatchActions).toBe(true);
        expect(selectedRows).toHaveLength(1);

        rerender(
          <DataTable
            rows={mockProps.rows.filter((row) => row.id !== 'b')}
            headers={mockProps.headers}
            render={renderSpy}
          />
        );

        ({ getBatchActionProps, selectedRows } = getLastCallFor(renderSpy)[0]);
        expect(getBatchActionProps().shouldShowBatchActions).toBe(false);
        expect(selectedRows).toHaveLength(0);
      });

      it('should keep selection state when unselected rows are removed', () => {
        const renderSpy = jest.fn<TableRender>(() => <></>);
        const { rerender } = render(
          <DataTable
            rows={mockProps.rows}
            headers={mockProps.headers}
            render={renderSpy}
          />
        );

        act(() => {
          getLastCallFor(renderSpy)[0].selectRow('b');
        });

        let { getBatchActionProps, selectedRows } =
          getLastCallFor(renderSpy)[0];
        expect(getBatchActionProps().shouldShowBatchActions).toBe(true);
        expect(selectedRows).toHaveLength(1);
        expect(selectedRows[0].id).toBe('b');

        rerender(
          <DataTable
            rows={mockProps.rows.filter((row) => row.id !== 'a')}
            headers={mockProps.headers}
            render={renderSpy}
          />
        );

        ({ getBatchActionProps, selectedRows } = getLastCallFor(renderSpy)[0]);
        expect(getBatchActionProps().shouldShowBatchActions).toBe(true);
        expect(selectedRows).toHaveLength(1);
        expect(selectedRows[0].id).toBe('b');
      });

      it('should update rows when receiving new props', () => {
        const { rerender } = render(<DataTable {...mockProps} />);
        const args = mockProps.render.mock.calls[0][0];

        expect(args.rows.length).toEqual(mockProps.rows.length);

        const nextRows = mockProps.rows.slice().reverse();

        rerender(<DataTable {...mockProps} rows={nextRows} />);

        const nextArgs = getLastCallFor(mockProps.render)[0];
        expect(nextArgs.rows.map((row) => row.id)).toEqual(['c', 'a', 'b']);
      });

      it('should not update rows when receiving equivalent props', () => {
        const { rerender } = render(<DataTable {...mockProps} />);
        mockProps.render.mockClear();

        rerender(
          <DataTable
            {...mockProps}
            rows={mockProps.rows.map((row) => ({ ...row }))}
          />
        );

        expect(mockProps.render).toHaveBeenCalledTimes(1);
      });

      it('should update cells when receiving new props', () => {
        const { rerender } = render(<DataTable {...mockProps} />);
        const args = mockProps.render.mock.calls[0][0];

        expect(args.rows.length).toEqual(mockProps.rows.length);

        const nextRows = mockProps.rows.map((row) => {
          return {
            ...row,
            fieldA: row.fieldA + '!',
          };
        });

        rerender(<DataTable {...mockProps} rows={nextRows} />);

        const nextArgs = getLastCallFor(mockProps.render)[0];
        expect(nextArgs.rows.map((row) => row.cells[0].value)).toEqual([
          'Field 2:A!',
          'Field 1:A!',
          'Field 3:A!',
        ]);
      });

      it('should never use mismatched headers and rows for render props while syncing new props', () => {
        const childrenSpy = jest.fn<TableRender>(() => <></>);
        const initialHeaders = [
          { key: 'fieldA', header: 'Field A' },
          { key: 'fieldB', header: 'Field B' },
        ];
        const initialRows = [
          { id: 'a', fieldA: 'A:1', fieldB: 'B:1' },
          { id: 'b', fieldA: 'A:2', fieldB: 'B:2' },
        ];
        const nextHeaders = [
          { key: 'fieldB', header: 'Field B' },
          { key: 'fieldC', header: 'Field C' },
        ];
        const nextRows = [
          { id: 'a', fieldB: 'B:1', fieldC: 'C:1' },
          { id: 'b', fieldB: 'B:2', fieldC: 'C:2' },
          { id: 'c', fieldB: 'B:3', fieldC: 'C:3' },
        ];

        const { rerender } = render(
          <DataTable headers={initialHeaders} rows={initialRows}>
            {childrenSpy}
          </DataTable>
        );

        // Every render must use headers and rows from the same version:
        // each row has exactly one cell per header, in header order.
        const expectCellsToMatchHeaders = ({
          headers,
          rows,
        }: TableRenderProps) => {
          const headerKeys = headers.map((header) => header.key);
          rows.forEach((row) => {
            expect(row.cells.map((cell) => cell.info.header)).toEqual(
              headerKeys
            );
          });
        };

        childrenSpy.mock.calls.forEach(([renderProps]) =>
          expectCellsToMatchHeaders(renderProps)
        );
        childrenSpy.mockClear();

        rerender(
          <DataTable headers={nextHeaders} rows={nextRows}>
            {childrenSpy}
          </DataTable>
        );

        const calls = childrenSpy.mock.calls.map(
          ([renderProps]) => renderProps
        );

        expect(calls.length).toBeGreaterThan(0);
        calls.forEach(expectCellsToMatchHeaders);

        // State is derived during render, so every render after the change
        // uses the new versions of both headers and rows.
        calls.forEach((call) => {
          expect(call.headers.map((header) => header.key)).toEqual([
            'fieldB',
            'fieldC',
          ]);
          expect(call.rows.map((row) => row.id)).toEqual(['a', 'b', 'c']);
          expect(call.rows[2].cells.map((cell) => cell.value)).toEqual([
            'B:3',
            'C:3',
          ]);
        });
      });
    });

    describe('expansion', () => {
      const renderExpandableTable = () =>
        render(
          <DataTable headers={mockProps.headers} rows={mockProps.rows}>
            {({
              rows,
              headers,
              getHeaderProps,
              getExpandHeaderProps,
              getRowProps,
              getExpandedRowProps,
              getCellProps,
            }) => (
              <TableContainer title="Expandable table">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableExpandHeader
                        enableToggle
                        {...getExpandHeaderProps()}
                      />
                      {headers.map((header) => (
                        <TableHeader
                          {...getHeaderProps({ header })}
                          key={header.key}>
                          {header.header}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <React.Fragment key={row.id}>
                        <TableExpandRow {...getRowProps({ row })}>
                          {row.cells.map((cell) => (
                            <TableCell
                              {...getCellProps({ cell })}
                              key={cell.id}>
                              {cell.value}
                            </TableCell>
                          ))}
                        </TableExpandRow>
                        {row.isExpanded && (
                          <TableExpandedRow
                            {...getExpandedRowProps({ row })}
                            colSpan={headers.length + 1}>
                            {`Details for ${row.id}`}
                          </TableExpandedRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DataTable>
        );

      const expandEachRow = async () => {
        for (const button of screen.getAllByRole('button', {
          name: 'Expand current row',
        })) {
          await userEvent.click(button);
        }
      };

      it('should collapse all rows on the first header click after expanding each row individually', async () => {
        renderExpandableTable();

        await expandEachRow();

        expect(screen.getAllByText(/^Details for/)).toHaveLength(rows.length);

        await userEvent.click(
          screen.getByRole('button', { name: 'Collapse all rows' })
        );

        expect(screen.queryAllByText(/^Details for/)).toHaveLength(0);
        expect(
          screen.getByRole('button', { name: 'Expand all rows' })
        ).toBeInTheDocument();
      });

      it('should expand all rows when a row was collapsed after expanding each row individually', async () => {
        renderExpandableTable();

        await expandEachRow();
        await userEvent.click(
          screen.getAllByRole('button', { name: 'Collapse current row' })[0]
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Expand all rows' })
        );

        expect(screen.getAllByText(/^Details for/)).toHaveLength(rows.length);
      });
    });

    describe('row click behavior', () => {
      it('should call onClick handler passed via getRowProps when row is clicked', async () => {
        const handleClick = jest.fn();

        render(
          <DataTable
            {...mockProps}
            render={({
              rows,
              headers,
              getRowProps,
              getHeaderProps,
              getCellProps,
            }) => (
              <TableContainer title="Test table">
                <Table>
                  <TableHead>
                    <TableRow>
                      {headers.map((header) => (
                        <TableHeader
                          {...getHeaderProps({ header })}
                          key={header.key}>
                          {header.header}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow
                        {...getRowProps({ row, onClick: handleClick })}
                        key={row.id}
                        data-testid={`row-${row.id}`}>
                        {row.cells.map((cell) => (
                          <TableCell {...getCellProps({ cell })} key={cell.id}>
                            {cell.value}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          />
        );

        const firstRow = screen.getByTestId('row-b');
        await userEvent.click(firstRow);

        expect(handleClick).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('sortBy called during initial render', () => {
    it('should not crash when sortBy is called immediately in render prop', () => {
      const mockProps = {
        rows: [
          { id: 'b', fieldA: 'Field 2:A', fieldB: 'Field 2:B' },
          { id: 'a', fieldA: 'Field 1:A', fieldB: 'Field 1:B' },
          { id: 'c', fieldA: 'Field 3:A', fieldB: 'Field 3:B' },
        ],
        headers: [
          { key: 'fieldA', header: 'Field A' },
          { key: 'fieldB', header: 'Field B' },
        ],
        isSortable: true,
        render: jest.fn<TableRender>(
          ({
            rows,
            headers,
            getHeaderProps,
            sortBy,
            getCellProps,
            getRowProps,
          }) => {
            // This is the problematic pattern - calling sortBy immediately during render
            // This should not crash with the fix
            React.useEffect(() => {
              sortBy('fieldA');
              // eslint-disable-next-line react-hooks/exhaustive-deps -- sorts once on mount, the pattern under test
            }, []);

            return (
              <Table>
                <TableHead>
                  <TableRow>
                    {headers.map((header) => (
                      <TableHeader
                        {...getHeaderProps({ header })}
                        key={header.key}>
                        {header.header}
                      </TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow {...getRowProps({ row })} key={row.id}>
                      {row.cells.map((cell) => (
                        <TableCell {...getCellProps({ cell })} key={cell.id}>
                          {cell.value}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            );
          }
        ),
      };

      // This should not throw an error
      expect(() => {
        render(<DataTable {...mockProps} />);
      }).not.toThrow();

      // Verify the table rendered successfully
      expect(screen.getAllByRole('row').length).toBe(4); // 3 data rows + 1 header row
    });

    it('should correctly sort rows when sortBy is called programmatically on mount', async () => {
      const mockProps = {
        rows: [
          { id: 'b', fieldA: 'Field 2:A', fieldB: 'Field 2:B' },
          { id: 'a', fieldA: 'Field 1:A', fieldB: 'Field 1:B' },
          { id: 'c', fieldA: 'Field 3:A', fieldB: 'Field 3:B' },
        ],
        headers: [
          { key: 'fieldA', header: 'Field A' },
          { key: 'fieldB', header: 'Field B' },
        ],
        isSortable: true,
        render: jest.fn<TableRender>(
          ({ rows, headers, getHeaderProps, getCellProps, getRowProps }) => {
            return (
              <Table>
                <TableHead>
                  <TableRow>
                    {headers.map((header) => (
                      <TableHeader
                        {...getHeaderProps({ header })}
                        key={header.key}>
                        {header.header}
                      </TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow {...getRowProps({ row })} key={row.id}>
                      {row.cells.map((cell) => (
                        <TableCell {...getCellProps({ cell })} key={cell.id}>
                          {cell.value}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            );
          }
        ),
      };

      render(<DataTable {...mockProps} />);

      // Get initial cell values
      const getCells = () =>
        screen.getAllByRole('cell').map((cell) => cell.textContent);
      const { sortBy } = getLastCallFor(mockProps.render)[0];

      // Initial order
      expect(getCells()).toEqual([
        'Field 2:A',
        'Field 2:B',
        'Field 1:A',
        'Field 1:B',
        'Field 3:A',
        'Field 3:B',
      ]);

      // Call sortBy programmatically (simulating immediate call during render)
      await act(async () => {
        sortBy('fieldA');
      });

      // Should be sorted ascending by fieldA
      expect(getCells()).toEqual([
        'Field 1:A',
        'Field 1:B',
        'Field 2:A',
        'Field 2:B',
        'Field 3:A',
        'Field 3:B',
      ]);
    });

    it('should handle rapid sortBy calls without crashing', async () => {
      const mockProps = {
        rows: [
          { id: 'b', fieldA: 'Field 2:A', fieldB: 'Field 2:B' },
          { id: 'a', fieldA: 'Field 1:A', fieldB: 'Field 1:B' },
        ],
        headers: [
          { key: 'fieldA', header: 'Field A' },
          { key: 'fieldB', header: 'Field B' },
        ],
        isSortable: true,
        render: jest.fn<TableRender>(
          ({ rows, headers, getHeaderProps, getCellProps, getRowProps }) => {
            return (
              <Table>
                <TableHead>
                  <TableRow>
                    {headers.map((header) => (
                      <TableHeader
                        {...getHeaderProps({ header })}
                        key={header.key}>
                        {header.header}
                      </TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow {...getRowProps({ row })} key={row.id}>
                      {row.cells.map((cell) => (
                        <TableCell {...getCellProps({ cell })} key={cell.id}>
                          {cell.value}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            );
          }
        ),
      };

      render(<DataTable {...mockProps} />);

      const { sortBy } = getLastCallFor(mockProps.render)[0];

      // Rapid successive calls should not crash
      expect(() => {
        act(() => {
          sortBy('fieldA');
          sortBy('fieldB');
          sortBy('fieldA');
        });
      }).not.toThrow();

      // Table should still be rendered
      expect(screen.getAllByRole('row').length).toBe(3); // 2 data rows + 1 header
    });

    it('should maintain state integrity when sortBy is called before full initialization', () => {
      const stateCapture: {
        hasRows: boolean;
        hasCells: boolean;
        cellCount: number;
      }[] = [];

      const mockProps = {
        rows: [{ id: 'a', fieldA: 'A', fieldB: 'B' }],
        headers: [
          { key: 'fieldA', header: 'Field A' },
          { key: 'fieldB', header: 'Field B' },
        ],
        isSortable: true,
        render: jest.fn<TableRender>(
          ({
            rows,
            headers,
            getHeaderProps,
            sortBy,
            getCellProps,
            getRowProps,
          }) => {
            // Capture state through rendered rows
            stateCapture.push({
              hasRows: !!rows,
              hasCells: rows.length > 0 && !!rows[0].cells,
              cellCount: rows.length > 0 ? rows[0].cells.length : 0,
            });

            // Immediate sortBy call
            if (stateCapture.length === 1) {
              sortBy('fieldA');
            }

            return (
              <Table>
                <TableHead>
                  <TableRow>
                    {headers.map((header) => (
                      <TableHeader
                        {...getHeaderProps({ header })}
                        key={header.key}>
                        {header.header}
                      </TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow {...getRowProps({ row })} key={row.id}>
                      {row.cells &&
                        row.cells.map((cell) => (
                          <TableCell {...getCellProps({ cell })} key={cell.id}>
                            {cell.value}
                          </TableCell>
                        ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            );
          }
        ),
      };

      render(<DataTable {...mockProps} />);

      // Verify state was always valid
      stateCapture.forEach((state) => {
        expect(state.hasRows).toBe(true);
        expect(state.hasCells).toBe(true);
        expect(state.cellCount).toBe(2); // Should always have 2 cells for 2 headers
      });
    });
  });

  describe('repeated synchronous commits', () => {
    const headers = [{ key: 'fieldA', header: 'Field A' }];

    // Each case makes DataTable re-derive its state on mount: a row field that
    // isn't a header, or no rows at all.
    it.each<[string, (i: number) => DataTableTestRow[]]>([
      [
        'rows with fields that are not headers',
        (i) => {
          return [
            { id: `row-${i}`, fieldA: `Value ${i}`, fieldB: `Extra ${i}` },
          ];
        },
      ],
      [
        'empty rows',
        () => {
          return [];
        },
      ],
    ])('should not exceed the maximum update depth with %s', (_, getRows) => {
      // React's limit is 50 nested updates. Mounting tables one at a time
      // with `flushSync` exceeds it if each mount leaves a pending update.
      // `render()` from Testing Library wraps updates in `act()`, which would
      // batch them, so this test renders into its own root outside of `act()`.
      const count = 60;
      const globalWithAct = globalThis as typeof globalThis & {
        IS_REACT_ACT_ENVIRONMENT?: boolean;
      };
      const previousActEnvironment = globalWithAct.IS_REACT_ACT_ENVIRONMENT;
      globalWithAct.IS_REACT_ACT_ENVIRONMENT = false;
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      try {
        expect(() => {
          for (let mounted = 1; mounted <= count; mounted++) {
            flushSync(() => {
              root.render(
                <>
                  {Array.from({ length: mounted }, (_, i) => (
                    <DataTable key={i} headers={headers} rows={getRows(i)}>
                      {({ rows, getTableProps, getRowProps }) => (
                        <Table {...getTableProps()}>
                          <TableBody>
                            {rows.map((row) => (
                              <TableRow {...getRowProps({ row })} key={row.id}>
                                {row.cells.map((cell) => (
                                  <TableCell key={cell.id}>
                                    {cell.value}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </DataTable>
                  ))}
                </>
              );
            });
          }
        }).not.toThrow();

        expect(screen.getAllByRole('table')).toHaveLength(count);
        expect(screen.queryAllByRole('cell')).toHaveLength(
          getRows(0).length * count
        );
      } finally {
        root.unmount();
        container.remove();
        globalWithAct.IS_REACT_ACT_ENVIRONMENT = previousActEnvironment;
      }
    });
  });

  describe('when the rows prop changes', () => {
    // https://github.com/carbon-design-system/carbon/issues/24569
    it('should never pass the render prop rows missing from the rows prop', () => {
      const headers = [{ key: 'fieldA', header: 'Field A' }];
      let currentRowIds: string[] = [];
      const staleRenders: string[][] = [];
      const renderTable = jest.fn<TableRender>(({ rows, getRowProps }) => {
        const ids = rows.map((row) => row.id);
        const hasStaleIds = ids.some((id) => {
          return !currentRowIds.includes(id);
        });
        if (hasStaleIds) {
          staleRenders.push(ids);
        }

        return (
          <Table>
            <TableBody>
              {rows.map((row) => (
                <TableRow {...getRowProps({ row })} key={row.id}>
                  {row.cells.map((cell) => (
                    <TableCell key={cell.id}>{cell.value}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        );
      });
      const renderWithRows = (nextRows: DataTableTestRow[]) => {
        currentRowIds = nextRows.map((row) => row.id);
        return (
          <DataTable headers={headers} rows={nextRows} render={renderTable} />
        );
      };

      const { rerender } = render(
        renderWithRows([
          { id: 'a1', fieldA: 'A1' },
          { id: 'a2', fieldA: 'A2' },
        ])
      );
      rerender(renderWithRows([{ id: 'b1', fieldA: 'B1' }]));

      expect(staleRenders).toEqual([]);
      expect(getLastCallFor(renderTable)[0].rows.map((row) => row.id)).toEqual([
        'b1',
      ]);
      expect(
        screen.getAllByRole('cell').map((cell) => cell.textContent)
      ).toEqual(['B1']);
    });
  });
});
