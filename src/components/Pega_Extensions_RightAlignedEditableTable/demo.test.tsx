import { render, screen } from '@testing-library/react';
import { composeStories } from '@storybook/react';
import * as DemoStories from './demo.stories';
import { parseFieldList, toRowConfig } from './utils';

const { Default } = composeStories(DemoStories);

test('renders the table and right-aligns only the listed columns', async () => {
  render(<Default />);
  expect(await screen.findByText('Edit computers')).toBeVisible();
  expect(screen.getByRole('columnheader', { name: 'Price' })).toHaveClass('align-end');
  expect(screen.getByRole('columnheader', { name: 'Brand' })).not.toHaveClass('align-end');
});

test('parses the authored field list', () => {
  expect([...parseFieldList(' OrderQty, .UnitCost  TotalCost,,')]).toEqual(['OrderQty', 'UnitCost', 'TotalCost']);
  expect(parseFieldList(undefined).size).toBe(0);
});

test('rewrites list-relative references for a single row', () => {
  expect(
    toRowConfig(
      {
        value: '@P .Meisai[].InputType',
        datasource: '@ASSOCIATED .Meisai[].InputType',
        listType: 'associated',
        readOnly: true,
        displayMode: 'DISPLAY_ONLY',
      },
      'Meisai',
    ),
  ).toEqual({
    datasource: '@ASSOCIATED .InputType',
    listType: 'associated',
  });
});
