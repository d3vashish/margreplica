export interface MenuItem {
  id: string;
  label: string;
  shortcut?: string;
  children?: MenuItem[];
  isSeparator?: boolean;
  isBold?: boolean;
  action?: string;
}

export interface MenuBarItem {
  id: string;
  label: string;
  underlineIndex?: number;
  children: MenuItem[];
}
