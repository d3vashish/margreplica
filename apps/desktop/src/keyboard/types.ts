export type FieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'search'
  | 'select'
  | 'grid'
  | 'button'
  | 'readonly';

export type KeyName =
  | 'Enter'
  | 'Tab'
  | 'ShiftTab'
  | 'ArrowDown'
  | 'ArrowUp'
  | 'ArrowRight'
  | 'ArrowLeft'
  | 'Escape'
  | 'F2'
  | 'F3'
  | 'F5'
  | 'F6'
  | 'F7'
  | 'F10'
  | 'F12';

export interface FieldAction {
  onEnter?: () => boolean | void;
  onTab?: () => boolean | void;
  onShiftTab?: () => boolean | void;
  onArrowDown?: () => boolean | void;
  onArrowUp?: () => boolean | void;
  onArrowRight?: () => boolean | void;
  onArrowLeft?: () => boolean | void;
  onEscape?: () => boolean | void;
  onF2?: () => boolean | void;
  onF3?: () => boolean | void;
  onF5?: () => boolean | void;
  onF6?: () => boolean | void;
  onF7?: () => boolean | void;
  onF10?: () => boolean | void;
  onF12?: () => boolean | void;
}

export interface FieldRegistration {
  id: string;
  group: string;
  type: FieldType;
  order: number;
  ref: React.RefObject<HTMLElement>;
  actions?: FieldAction;
  disabled?: boolean;
}
