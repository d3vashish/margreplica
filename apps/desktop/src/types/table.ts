export interface TableColumn {
  key: string;
  label: string;
  width: number;
  align?: 'left' | 'right' | 'center';
  mono?: boolean;
  editable?: boolean;
  editor?: 'text' | 'number' | 'search';
}

export interface TableRow {
  id: string;
  cells: Record<string, string | number>;
  isEmpty?: boolean;
  isFocused?: boolean;
}

export interface TableConfig {
  columns: TableColumn[];
  rows: TableRow[];
  emptyRowCount?: number;
  headerBackground?: 'green' | 'blue';
}

export interface CellCursor {
  row: number;
  col: number;
}

export interface SearchResult {
  id: string | number;
  label: string;
  subtitle?: string;
  stock?: string;
  meta?: Record<string, string>;
}
