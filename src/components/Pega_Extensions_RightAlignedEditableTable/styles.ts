import styled, { css } from 'styled-components';
import { defaultThemeProp, type themeDefinition } from '@pega/cosmos-react-core';

// Uses the Cosmos table theme tokens (same source as the OOTB table) instead of hard-coded colors and widths.
const StyledPegaExtensionsRightAlignedEditableTableWrapper = styled.div(
  ({ theme }: { theme: typeof themeDefinition }) => {
    const { header, body } = theme.components.table;
    const { spacing } = theme.base;
    return css`
      overflow: auto;

      & table {
        border-collapse: collapse;
        width: 100%;
        border: ${body['border-width']} solid ${body['border-color']};
      }

      & th,
      & td {
        border: ${body['border-width']} solid ${body['border-color']};
        padding: calc(0.5 * ${spacing}) ${spacing};
        vertical-align: middle;
      }

      & th {
        text-align: start;
        white-space: nowrap;
        color: ${header['foreground-color']};
        background-color: ${header['background-color']};
        border-color: ${header['border-color']};
        font-weight: ${theme.base['font-weight']['semi-bold']};
      }

      & td {
        color: ${body['foreground-color']};
        background-color: ${body['background-color']};
      }

      /* Right-aligned columns: OOTB Cosmos inputs use \`text-align: inherit\`, so the typed value follows the cell. */
      & th.align-end,
      & td.align-end {
        text-align: end;
      }

      & th.action-column,
      & td.action-column {
        width: 1%;
        text-align: center;
      }

      & caption {
        padding-block: ${spacing};
        text-align: start;
      }
    `;
  },
);

StyledPegaExtensionsRightAlignedEditableTableWrapper.defaultProps = defaultThemeProp;

export default StyledPegaExtensionsRightAlignedEditableTableWrapper;
