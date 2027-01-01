/**
 * Copyright IBM Corp. 2024, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it, jest } from '@jest/globals';
import React from 'react';
import Pagination from '../Pagination';
import userEvent from '@testing-library/user-event';
import {
  act,
  getAllByRole,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

describe('Pagination', () => {
  describe('renders as expected - Component API', () => {
    it('should spread extra props onto outermost element', () => {
      const { container } = render(
        <Pagination data-testid="test-id" pageSizes={[10]} />
      );

      expect(container.firstChild).toHaveAttribute('data-testid', 'test-id');
    });

    it('should label icon with backwardText', () => {
      render(<Pagination backwardText="Move backwards" pageSizes={[10]} />);

      expect(screen.getByText('Move backwards')).toBeInTheDocument();
    });

    it('should support a custom `className` prop on the outermost element', () => {
      const { container } = render(
        <Pagination className="custom-class" pageSizes={[10]} />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('should disable controls with disabled', () => {
      render(<Pagination disabled pageSizes={[10]} />);

      expect(
        screen.getByRole('button', { name: 'Next page', hidden: true })
      ).toBeDisabled();

      expect(
        screen.getByRole('button', { name: 'Previous page', hidden: true })
      ).toBeDisabled();
    });

    it('should label icon with forwardText', () => {
      render(<Pagination forwardText="forward" pageSizes={[10]} />);

      expect(screen.getByText('forward')).toBeInTheDocument();
    });

    it('should respect itemRangeText prop', () => {
      render(
        <Pagination
          totalItems={40}
          pageSizes={[10, 20]}
          pageSize={4}
          page={1}
          itemRangeText={(min, max, total) =>
            `${min}–${max} de ${total} éléments`
          }
        />
      );

      expect(screen.getByText('1–10 de 40 éléments')).toBeInTheDocument();
    });

    it('should respect itemText prop', () => {
      render(
        <Pagination
          pagesUnknown
          pageSizes={[10, 20]}
          pageSize={4}
          page={1}
          itemText={(min, max) => `${min}-${max} éléments`}
        />
      );

      expect(screen.getByText('1-10 éléments')).toBeInTheDocument();
    });

    it('should respect itemsPerPageText prop', () => {
      render(
        <Pagination pageSizes={[10]} itemsPerPageText={'éléments par page'} />
      );

      expect(screen.getByText('éléments par page')).toBeInTheDocument();
    });

    it('should call onChange when switching pages using the buttons', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          pageSizes={[10, 20]}
          pageSize={4}
          page={3}
          onChange={onChange}
        />
      );

      await userEvent.click(screen.getByLabelText('Previous page'));
      await userEvent.click(screen.getByLabelText('Next page'));
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ page: 2 })
      );
      expect(onChange).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ page: 3 })
      );
    });

    it('should call onChange when switching pages using the dropdown', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          totalItems={2}
          pageSizes={[1]}
          pageSize={1}
          page={1}
          onChange={onChange}
        />
      );
      await userEvent.selectOptions(screen.getByLabelText(/Page/), '2');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 })
      );
    });

    it('should call onChange when changing page size using the dropdown', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          totalItems={2}
          pageSizes={[1, 2]}
          pageSize={1}
          page={1}
          onChange={onChange}
        />
      );
      await userEvent.selectOptions(
        screen.getByLabelText('Items per page:'),
        '2'
      );
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({ pageSize: 2 })
      );
    });

    it('should keep focus on the previous button if there is a previous page after it is clicked', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          pageSizes={[10, 20]}
          pageSize={10}
          page={3}
          onChange={onChange}
        />
      );

      await userEvent.click(screen.getByLabelText('Previous page'));
      expect(screen.getByLabelText('Previous page')).toHaveFocus();
    });

    it('should change focus off the previous button and to the next button if there is no previous page after it is clicked', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          pageSizes={[10, 20]}
          pageSize={10}
          page={2}
          totalItems={15}
          onChange={onChange}
        />
      );

      await userEvent.click(screen.getByLabelText('Previous page'));
      act(() => {
        expect(screen.getByLabelText('Next page')).toHaveFocus();
      });
    });

    it('should keep focus on the next button if there is a next page after it is clicked', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          pageSizes={[10, 20]}
          pageSize={10}
          page={2}
          onChange={onChange}
        />
      );

      await userEvent.click(screen.getByLabelText('Next page'));
      expect(screen.getByLabelText('Next page')).toHaveFocus();
    });
    it('should focus on the previous button when next page is clicked and just contain two pages', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          pageSizes={[10, 20]}
          pageSize={10}
          totalItems={18}
          page={1}
          onChange={onChange}
        />
      );

      await userEvent.click(screen.getByLabelText('Next page'));
      act(() => {
        expect(screen.getByLabelText('Previous page')).toHaveFocus();
      });
    });

    it('should change focus off the next button and to the previous button if there is no next page after it is clicked', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          pageSizes={[10, 20]}
          pageSize={10}
          totalItems={31}
          page={3}
          onChange={onChange}
        />
      );

      await userEvent.click(screen.getByLabelText('Next page'));
      expect(screen.getByLabelText('Previous page')).toHaveFocus();
    });

    it('should change page based on page', () => {
      render(
        <Pagination
          totalItems={40}
          pageSizes={[10, 20]}
          pageSize={4}
          page={2}
        />
      );

      expect(screen.getByText('11–20 of 40 items')).toBeInTheDocument();
    });

    it('should update the text when switching pages using the buttons', async () => {
      render(<Pagination pageSizes={[10, 20]} pageSize={10} page={3} />);
      expect(screen.getByText('21–30 items')).toBeInTheDocument();

      await userEvent.click(screen.getByLabelText('Previous page'));
      expect(screen.getByText('11–20 items')).toBeInTheDocument();

      await userEvent.click(screen.getByLabelText('Next page'));
      expect(screen.getByText('21–30 items')).toBeInTheDocument();
    });

    it('should update the text when switching pages using the dropdown', async () => {
      render(
        <Pagination totalItems={2} pageSizes={[1]} pageSize={1} page={1} />
      );
      expect(screen.getByText('1–1 of 2 items')).toBeInTheDocument();

      await userEvent.selectOptions(screen.getByLabelText(/Page/), '2');
      expect(screen.getByText('2–2 of 2 items')).toBeInTheDocument();
    });

    it('should update the text when switching page size using the dropdown', async () => {
      render(
        <Pagination totalItems={2} pageSizes={[1, 2]} pageSize={1} page={1} />
      );
      expect(screen.getByText('1–1 of 2 items')).toBeInTheDocument();

      await userEvent.selectOptions(
        screen.getByLabelText('Items per page:'),
        '2'
      );
      expect(screen.getByText('1–2 of 2 items')).toBeInTheDocument();
    });

    it('should respect pageInputDisabled prop', () => {
      render(<Pagination pageSizes={[10]} pageInputDisabled />);

      expect(
        screen.getByRole('combobox', { name: /^Page of \d+ pages?$/ })
      ).toHaveAttribute('disabled');
    });

    it('should respect pageRangeText prop', () => {
      render(
        <Pagination
          totalItems={40}
          pageSizes={[10, 20]}
          pageSize={4}
          page={2}
          pagesUnknown={false}
          pageRangeText={(page, totalPages) => {
            return `${page} de ${totalPages}`;
          }}
        />
      );

      expect(screen.getByText('2 de 4')).toBeInTheDocument();
    });

    it('should respect pageSelectLabelText prop', () => {
      render(
        <Pagination
          totalItems={40}
          pageSizes={[10, 20]}
          pageSize={10}
          page={2}
          pagesUnknown={false}
          pageSelectLabelText={(totalPages) => {
            return `Página de ${totalPages} ${totalPages === 1 ? 'página' : 'páginas'}`;
          }}
        />
      );

      expect(screen.getByText('Página de 4 páginas')).toBeInTheDocument();
    });

    it('should respect pageSize prop', () => {
      render(
        <Pagination
          totalItems={40}
          pageSizes={[10, 20, 30, 40]}
          pageSize={20}
          page={2}
        />
      );

      expect(screen.getByText('21–40 of 40 items')).toBeInTheDocument();
    });

    it('should respect pageSize prop with a custom label', () => {
      render(
        <Pagination
          totalItems={40}
          pageSizes={[
            { text: 'Five', value: 5 },
            { text: 'Ten', value: 10 },
          ]}
          pageSize={10}
          page={1}
        />
      );

      expect(screen.getByText('1–10 of 40 items')).toBeInTheDocument();
      expect(screen.getByText('Ten')).toBeInTheDocument();
    });

    it('should respect pageSizeInputDisabled prop', () => {
      render(
        <Pagination
          pageSizes={[10, 20, 30, 40]}
          totalItems={40}
          pageSizeInputDisabled
        />
      );

      expect(
        screen.getByRole('combobox', { name: 'Items per page:' })
      ).toHaveAttribute('disabled');
    });

    it('should respect pageSizes prop', () => {
      render(<Pagination pageSizes={[10, 20, 30, 40]} totalItems={40} />);

      expect(screen.getAllByRole('option')[0]).toHaveValue('10');
      expect(screen.getAllByRole('option')[1]).toHaveValue('20');
      expect(screen.getAllByRole('option')[2]).toHaveValue('30');
      expect(screen.getAllByRole('option')[3]).toHaveValue('40');
    });

    it('should respect pageText prop', () => {
      const page = 1;
      render(
        <Pagination
          pageText={(page) => `página ${page}`}
          pageSizes={[10, 20]}
          page={page}
          pagesUnknown={true}
        />
      );

      expect(screen.getByText(`página ${page}`)).toBeInTheDocument();
    });

    it('should include only current page when pagesUnknown', () => {
      const page = 1;
      render(
        <Pagination pageSizes={[10, 20]} page={page} pagesUnknown={true} />
      );

      expect(screen.queryByText(`page ${page}`)).toBeInTheDocument();
    });

    it('should respect size prop', () => {
      const { container } = render(<Pagination size="sm" pageSizes={[10]} />);

      expect(container.firstChild).toHaveClass('cds--pagination--sm');
      expect(container.firstChild).toHaveClass('cds--layout--size-sm');
    });

    it('should respect xs size prop', () => {
      const { container } = render(<Pagination size="xs" pageSizes={[10]} />);

      expect(container.firstChild).toHaveClass('cds--pagination--xs');
      expect(container.firstChild).toHaveClass('cds--layout--size-xs');
    });

    it('should respect sm size prop', () => {
      const { container } = render(<Pagination size="sm" pageSizes={[10]} />);

      expect(container.firstChild).toHaveClass('cds--pagination--sm');
      expect(container.firstChild).toHaveClass('cds--layout--size-sm');
    });

    it('should respect md size prop', () => {
      const { container } = render(<Pagination size="md" pageSizes={[10]} />);

      expect(container.firstChild).toHaveClass('cds--pagination--md');
      expect(container.firstChild).toHaveClass('cds--layout--size-md');
    });

    it('should respect lg size prop', () => {
      const { container } = render(<Pagination size="lg" pageSizes={[10]} />);

      expect(container.firstChild).toHaveClass('cds--pagination--lg');
      expect(container.firstChild).toHaveClass('cds--layout--size-lg');
    });

    it('should respect totalItems prop', () => {
      const total = 40;
      render(<Pagination totalItems={total} pageSizes={[10]} />);

      expect(screen.getByText(`1–10 of ${total} items`)).toBeInTheDocument();
    });
    it('should allow totalItems undefined', () => {
      render(<Pagination pagesUnknown={true} pageSizes={[10]} />);

      expect(screen.getByText(`page 1`)).toBeInTheDocument();
      expect(
        document.querySelector('.cds--pagination__unknown-pages-text')
      ).toBeInTheDocument();
      expect(
        document.querySelector('.cds--select__page-number')
      ).not.toBeInTheDocument();
    });

    it('Next button should be enabled if totalItems undefined and pagesUnknown is true', () => {
      render(<Pagination pagesUnknown={true} pageSizes={[10]} />);
      expect(screen.getByLabelText('Next page')).not.toBeDisabled();
    });

    it('should handle zero total items', () => {
      render(
        <Pagination
          totalItems={0}
          pageSizes={[10, 20]}
          pageSize={10}
          page={1}
        />
      );
      expect(screen.getByLabelText('Next page')).toBeDisabled();
      expect(screen.getByText('0–0 of 0 items')).toBeInTheDocument();
    });

    it('should update the page when updated externally', () => {
      const commonProps = {
        totalItems: 4,
        pageSizes: [2],
        pageSize: 2,
      };
      const { rerender } = render(<Pagination {...commonProps} page={1} />);
      expect(screen.getByText('1–2 of 4 items')).toBeInTheDocument();
      rerender(<Pagination {...commonProps} page={2} />);
      expect(screen.getByText('3–4 of 4 items')).toBeInTheDocument();
    });

    it('should update the page size when updated externally', () => {
      const commonProps = {
        page: 1,
        totalItems: 4,
        pageSizes: [2, 4],
      };
      const { rerender } = render(<Pagination {...commonProps} pageSize={2} />);
      expect(screen.getByText('1–2 of 4 items')).toBeInTheDocument();
      rerender(<Pagination {...commonProps} pageSize={4} />);
      expect(screen.getByText('1–4 of 4 items')).toBeInTheDocument();
    });

    it('should update page size when page size and page sizes change together', () => {
      const commonProps = {
        page: 1,
        totalItems: 200,
      };
      const { rerender } = render(
        <Pagination {...commonProps} pageSizes={[10, 20]} pageSize={10} />
      );
      expect(screen.getByText('1–10 of 200 items')).toBeInTheDocument();

      rerender(
        <Pagination {...commonProps} pageSizes={[25, 50, 100]} pageSize={50} />
      );

      expect(screen.getByText('1–50 of 200 items')).toBeInTheDocument();
      expect(screen.getByLabelText('Items per page:')).toHaveValue('50');
    });

    it('should update the page sizes when updated externally', () => {
      const commonProps = {
        page: 1,
        totalItems: 4,
        pageSize: 2,
      };
      const { rerender } = render(
        <Pagination {...commonProps} pageSizes={[2, 4]} />
      );
      const select = screen.getByLabelText('Items per page:');

      expect(getAllByRole(select, 'option')).toHaveLength(2);
      expect(getAllByRole(select, 'option')[0]).toHaveValue('2');
      expect(getAllByRole(select, 'option')[1]).toHaveValue('4');

      rerender(<Pagination {...commonProps} pageSizes={[1, 2, 3]} />);

      expect(getAllByRole(select, 'option')).toHaveLength(3);
      expect(getAllByRole(select, 'option')[0]).toHaveValue('1');
      expect(getAllByRole(select, 'option')[1]).toHaveValue('2');
      expect(getAllByRole(select, 'option')[2]).toHaveValue('3');
    });

    it('should update the page to 1 when the updated page sizes do not include the new size', () => {
      const commonProps = {
        page: 2,
        totalItems: 4,
        pageSize: 2,
      };
      const { rerender } = render(
        <Pagination {...commonProps} pageSizes={[2, 4]} />
      );
      expect(screen.getByText('3–4 of 4 items')).toBeInTheDocument();

      rerender(<Pagination {...commonProps} pageSizes={[1]} />);
      expect(screen.getByText('1–1 of 4 items')).toBeInTheDocument();
    });

    it('should reset page size when updated page sizes drop the current size', () => {
      const commonProps = {
        page: 2,
        totalItems: 6,
        pageSize: 2,
      };
      const { rerender } = render(
        <Pagination {...commonProps} pageSizes={[2, 4]} />
      );

      expect(screen.getByText('3–4 of 6 items')).toBeInTheDocument();

      rerender(<Pagination {...commonProps} pageSizes={[3]} />);

      const select = screen.getByLabelText('Items per page:');

      expect(select).toHaveValue('3');
      expect(screen.getByText('1–3 of 6 items')).toBeInTheDocument();
    });

    it('should sync page size when pageSizes and pageSize update together', () => {
      const commonProps = {
        page: 1,
        totalItems: 8,
      };
      const { rerender } = render(
        <Pagination {...commonProps} pageSizes={[2, 4]} pageSize={2} />
      );

      expect(screen.getByText('1–2 of 8 items')).toBeInTheDocument();

      rerender(
        <Pagination {...commonProps} pageSizes={[5, 10]} pageSize={10} />
      );

      const select = screen.getByLabelText('Items per page:');

      expect(select).toHaveValue('10');
      expect(screen.getByText('1–8 of 8 items')).toBeInTheDocument();
    });

    it('should call onChange when updated page sizes drop the current size', async () => {
      const onChange = jest.fn();
      const commonProps = {
        page: 2,
        totalItems: 6,
        pageSize: 2,
        onChange,
      };
      const { rerender } = render(
        <Pagination {...commonProps} pageSizes={[2, 4]} />
      );

      rerender(<Pagination {...commonProps} pageSizes={[3]} />);

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
      });

      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, pageSize: 3 })
      );
    });

    it('should map each tooltip position prop to the correct button', () => {
      render(
        <Pagination
          pageSizes={[10]}
          backwardTextTooltipPosition="right"
          forwardTextTooltipPosition="bottom"
        />
      );

      const previousButton = screen.getByLabelText('Previous page');
      const nextButton = screen.getByLabelText('Next page');

      expect(
        previousButton.closest('.cds--popover--right')
      ).toBeInTheDocument();

      expect(nextButton.closest('.cds--popover--bottom')).toBeInTheDocument();
    });

    it('should call onChange when renderPageSelect calls onSetPage', async () => {
      const onChange = jest.fn();

      render(
        <Pagination
          totalItems={30}
          pageSizes={[10]}
          pageSize={10}
          page={1}
          onChange={onChange}
          renderPageSelect={({ onSetPage }) => (
            <button onClick={() => onSetPage(3)}>Go to 3</button>
          )}
        />
      );

      await userEvent.click(screen.getByText('Go to 3'));

      expect(onChange).toHaveBeenCalledWith({ page: 3, pageSize: 10 });
    });

    it('should call onChange when renderPageSelect calls onSetPage with a string', async () => {
      const onChange = jest.fn();

      render(
        <Pagination
          totalItems={30}
          pageSizes={[10]}
          pageSize={10}
          page={1}
          onChange={onChange}
          renderPageSelect={({ onSetPage }) => (
            <button onClick={() => onSetPage('3')}>Go to 3</button>
          )}
        />
      );

      await userEvent.click(screen.getByText('Go to 3'));

      expect(onChange).toHaveBeenCalledWith({ page: 3, pageSize: 10 });
    });

    it('should not call onChange when disabled and renderPageSelect calls onSetPage', async () => {
      const onChange = jest.fn();

      render(
        <Pagination
          totalItems={30}
          pageSizes={[10]}
          pageSize={10}
          page={1}
          disabled
          onChange={onChange}
          renderPageSelect={({ onSetPage }) => (
            <button onClick={() => onSetPage(3)}>Go to 3</button>
          )}
        />
      );

      await userEvent.click(screen.getByText('Go to 3'));

      expect(onChange).not.toHaveBeenCalled();
    });

    it('should not call onChange when pageInputDisabled and renderPageSelect calls onSetPage', async () => {
      const onChange = jest.fn();

      render(
        <Pagination
          totalItems={30}
          pageSizes={[10]}
          pageSize={10}
          page={1}
          pageInputDisabled
          onChange={onChange}
          renderPageSelect={({ onSetPage }) => (
            <button onClick={() => onSetPage(3)}>Go to 3</button>
          )}
        />
      );

      await userEvent.click(screen.getByText('Go to 3'));

      expect(onChange).not.toHaveBeenCalled();
    });

    it('should not call onChange when renderPageSelect calls onSetPage with a non-integer', async () => {
      const onChange = jest.fn();

      render(
        <Pagination
          totalItems={30}
          pageSizes={[10]}
          pageSize={10}
          page={1}
          onChange={onChange}
          renderPageSelect={({ onSetPage }) => (
            <button onClick={() => onSetPage(1.5)}>Go to 1.5</button>
          )}
        />
      );

      await userEvent.click(screen.getByText('Go to 1.5'));

      expect(onChange).not.toHaveBeenCalled();
    });

    it('should not render renderPageSelect when pagesUnknown is true', () => {
      const renderPageSelect = jest.fn(() => <div>custom select</div>);

      render(
        <Pagination
          totalItems={30}
          pageSizes={[10]}
          pageSize={10}
          page={1}
          pagesUnknown
          renderPageSelect={renderPageSelect}
        />
      );

      expect(renderPageSelect).not.toHaveBeenCalled();
      expect(screen.queryByText('custom select')).not.toBeInTheDocument();
    });
  });

  describe('when totalItems shrinks', () => {
    const defaultProps = { pageSizes: [10, 20], pageSize: 10 };

    it('should move to the last valid page and call onChange once', () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          totalItems={103}
        />
      );

      rerender(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          totalItems={25}
        />
      );

      expect(screen.getByText('21–25 of 25 items')).toBeInTheDocument();
      expect(screen.getByLabelText('Page of 3 pages')).toHaveValue('3');
      expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
      expect(
        screen.getByRole('button', { name: 'Previous page' })
      ).toBeEnabled();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith({ page: 3, pageSize: 10 });
    });

    it('should disable both buttons when one page is left after navigating', async () => {
      const { rerender } = render(
        <Pagination {...defaultProps} totalItems={103} />
      );

      await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
      await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
      expect(screen.getByText('21–30 of 103 items')).toBeInTheDocument();

      rerender(<Pagination {...defaultProps} totalItems={10} />);

      expect(screen.getByText('1–10 of 10 items')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
      expect(
        screen.getByRole('button', { name: 'Previous page' })
      ).toBeDisabled();
    });

    it('should move to page 1 when totalItems becomes 0', () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          totalItems={103}
        />
      );

      rerender(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          totalItems={0}
        />
      );

      expect(screen.getByText('0–0 of 0 items')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Previous page' })
      ).toBeDisabled();
      expect(onChange).toHaveBeenCalledWith({ page: 1, pageSize: 10 });
    });

    it('should keep the page when it is still valid', () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={2}
          totalItems={103}
        />
      );

      rerender(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={2}
          totalItems={20}
        />
      );

      expect(screen.getByText('11–20 of 20 items')).toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should not call onChange when page is updated to a valid page at the same time', () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          totalItems={103}
        />
      );

      rerender(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={1}
          totalItems={25}
        />
      );

      expect(screen.getByText('1–10 of 25 items')).toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should use the new pageSize when it is updated at the same time', () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          totalItems={103}
        />
      );

      rerender(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          pageSize={20}
          totalItems={50}
        />
      );

      expect(screen.getByText('41–50 of 50 items')).toBeInTheDocument();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith({ page: 3, pageSize: 20 });
    });

    it('should compare with the last known total when totalItems is temporarily undefined', () => {
      const { rerender } = render(
        <Pagination {...defaultProps} page={5} totalItems={103} />
      );

      rerender(<Pagination {...defaultProps} page={5} />);
      rerender(<Pagination {...defaultProps} page={5} totalItems={10} />);

      expect(screen.getByText('1–10 of 10 items')).toBeInTheDocument();
    });

    it('should keep the page when pagesUnknown is true', () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          pagesUnknown
          totalItems={103}
        />
      );

      rerender(
        <Pagination
          {...defaultProps}
          onChange={onChange}
          page={5}
          pagesUnknown
          totalItems={10}
        />
      );

      expect(screen.getByText('page 5')).toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('optional pageSizes', () => {
    it('should not render the sizer when pageSizes is omitted', () => {
      render(
        <Pagination
          totalItems={350}
          pageSize={10}
          page={1}
          itemsPerPageText="Items per page:"
        />
      );

      expect(
        screen.queryByLabelText('Items per page:')
      ).not.toBeInTheDocument();
    });

    it('should render without crashing when pageSizes is omitted', () => {
      const { container } = render(
        <Pagination totalItems={350} pageSize={10} page={1} />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should show item-range text when pageSizes is omitted', () => {
      render(<Pagination totalItems={350} pageSize={10} page={1} />);

      expect(screen.getByText('1–10 of 350 items')).toBeInTheDocument();
    });

    it('should navigate pages with buttons when pageSizes is omitted', async () => {
      const onChange = jest.fn();
      render(
        <Pagination
          totalItems={350}
          pageSize={10}
          page={2}
          onChange={onChange}
        />
      );

      await userEvent.click(screen.getByLabelText('Previous page'));
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1 })
      );
    });

    it('should fall back to 10 items per page when neither pageSizes nor pageSize is provided', () => {
      render(<Pagination totalItems={350} page={1} />);

      // With DEFAULT_PAGE_SIZE=10, first page shows items 1–10
      expect(screen.getByText('1–10 of 350 items')).toBeInTheDocument();
    });

    it('should treat an empty pageSizes array as no sizer without crashing', () => {
      render(
        <Pagination
          totalItems={350}
          pageSizes={[]}
          pageSize={10}
          page={1}
          itemsPerPageText="Items per page:"
        />
      );

      expect(
        screen.queryByLabelText('Items per page:')
      ).not.toBeInTheDocument();
      expect(screen.getByText('1–10 of 350 items')).toBeInTheDocument();
    });

    it('should hide the sizer when pageSizes is removed after initial render', async () => {
      const { rerender } = render(
        <Pagination
          totalItems={350}
          pageSizes={[10, 20]}
          pageSize={10}
          page={1}
          itemsPerPageText="Items per page:"
        />
      );

      expect(screen.getByLabelText('Items per page:')).toBeInTheDocument();

      rerender(
        <Pagination
          totalItems={350}
          pageSize={10}
          page={1}
          itemsPerPageText="Items per page:"
        />
      );

      expect(
        screen.queryByLabelText('Items per page:')
      ).not.toBeInTheDocument();
    });

    it('should reset pageSize to DEFAULT_PAGE_SIZE when pageSizes is removed', () => {
      const { rerender } = render(
        <Pagination
          totalItems={350}
          pageSizes={[20, 50]}
          pageSize={20}
          page={1}
        />
      );

      expect(screen.getByText('1–20 of 350 items')).toBeInTheDocument();

      rerender(<Pagination totalItems={350} page={1} />);

      expect(screen.getByText('1–10 of 350 items')).toBeInTheDocument();
    });

    it('should preserve a controlled pageSize when pageSizes is removed', () => {
      const { rerender } = render(
        <Pagination
          totalItems={350}
          pageSizes={[20, 50]}
          pageSize={20}
          page={1}
        />
      );

      expect(screen.getByText('1–20 of 350 items')).toBeInTheDocument();

      rerender(<Pagination totalItems={350} pageSize={20} page={1} />);

      expect(screen.getByText('1–20 of 350 items')).toBeInTheDocument();
    });
  });
});
