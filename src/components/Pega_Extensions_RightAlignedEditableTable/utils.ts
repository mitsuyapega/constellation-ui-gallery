/**
 * Given the PConnect object of a Template component, retrieve the children
 * metadata of all regions.
 * @param {Function} pConnect PConnect of a Template component.
 */
export default function getAllFields(pConnect: any) {
  const metadata = pConnect().getRawMetadata();
  if (!metadata.children) {
    return [];
  }

  let allFields = [];

  const makeField = (f: any) => {
    if (typeof f.config.value === 'string') {
      return {
        ...pConnect().resolveConfigProps(f.config),
        type: f.type,
        // Property name without the leading dot (e.g. "UnitCost"); used to match the right-aligned field list.
        propertyName: f.config.value.substring(f.config.value.lastIndexOf('.') + 1),
        // Authored field config (datasource, listType, readOnly, ...), kept so cells get the same config as the OOTB table.
        rawConfig: f.config,
        propref: `@P ${f.config.value.substring(f.config.value.lastIndexOf('.'))}`,
        pageref: f.config.value.substring(f.config.value.indexOf(' .') + 2, f.config.value.indexOf('[].')),
      };
    }
    return {
      ...pConnect().resolveConfigProps(f.config),
      type: f.type,
    };
  };

  const hasRegions = !!metadata.children[0]?.children;
  if (hasRegions) {
    metadata.children.forEach((region: any) =>
      region.children.forEach((field: any) => {
        allFields.push(makeField(field));
        if (field.type === 'Group' && field.children) {
          field.children.forEach((gf: any) => allFields.push(makeField(gf)));
        }
      }),
    );
  } else {
    allFields = metadata.children.map(makeField);
  }
  return allFields;
}

// Only these authored keys are passed to the cell component. Passing the whole config is not safe:
// fields placed in a DETAILS template region carry display settings (readOnly, displayMode, ...), and
// passing everything also stopped the Declare Expression recalculation (2026-12-24 PoC, ADR 5.2).
// The datasource keys are the ones the OOTB Dropdown (25.1.4) reads to build its options.
const CELL_CONFIG_KEYS = [
  'datasource',
  'listType',
  'deferDatasource',
  'parameters',
  'columns',
  'datasourceMetadata',
  'placeholder',
  'helperText',
  'required',
  'disabled',
];

/**
 * Picks the cell-relevant keys of an authored field config (see CELL_CONFIG_KEYS) and rewrites
 * list-relative references so that they resolve against one row.
 * For example "@ASSOCIATED .Meisai[].InputType" becomes "@ASSOCIATED .InputType" when pageref is "Meisai".
 */
export function toRowConfig(config: any, pageref: string): any {
  const editableConfig = Object.fromEntries(
    Object.entries(config ?? {}).filter(([key]) => CELL_CONFIG_KEYS.includes(key)),
  );
  const listPrefix = `.${pageref}[].`;
  const rewrite = (value: any): any => {
    if (typeof value === 'string') return value.split(listPrefix).join('.');
    if (Array.isArray(value)) return value.map(rewrite);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, rewrite(v)]));
    }
    return value;
  };
  return rewrite(editableConfig);
}

/**
 * Parses the authored comma/space separated list of property names (e.g. "OrderQty, UnitCost")
 * into a set. Leading dots are ignored so ".UnitCost" and "UnitCost" are equivalent.
 */
export function parseFieldList(list?: string): Set<string> {
  return new Set(
    (list ?? '')
      .split(/[\s,]+/)
      .map((name) => name.trim().replace(/^\./, ''))
      .filter(Boolean),
  );
}
