import type { FieldRegistration, FieldAction, KeyName } from './types';

interface Scope {
  fields: Map<string, FieldRegistration>;
  groups: Map<string, string[]>;
  active: { group: string; fieldId: string } | null;
}

const ACTION_MAP: Record<KeyName, keyof FieldAction | undefined> = {
  Enter: 'onEnter',
  Tab: 'onTab',
  ShiftTab: 'onShiftTab',
  ArrowDown: 'onArrowDown',
  ArrowUp: 'onArrowUp',
  ArrowRight: 'onArrowRight',
  ArrowLeft: 'onArrowLeft',
  Escape: 'onEscape',
  F2: 'onF2',
  F3: 'onF3',
  F5: 'onF5',
  F6: 'onF6',
  F7: 'onF7',
  F10: 'onF10',
  F12: 'onF12',
};

export class KeyboardEngine {
  private scopes = new Map<string, Scope>();
  private stack: string[] = [];

  pushScope(scopeId: string) {
    this.stack.push(scopeId);
    if (!this.scopes.has(scopeId)) {
      this.scopes.set(scopeId, {
        fields: new Map(),
        groups: new Map(),
        active: null,
      });
    }
  }

  popScope(scopeId: string) {
    const idx = this.stack.lastIndexOf(scopeId);
    if (idx !== -1) this.stack.splice(idx, 1);
  }

  isCurrentScope(scopeId: string) {
    return this.stack[this.stack.length - 1] === scopeId;
  }

  /** Check if a scope is managed by this engine (pushed at least once). */
  hasScope(scopeId: string) {
    return this.scopes.has(scopeId);
  }

  register(scopeId: string, field: FieldRegistration) {
    const scope = this.scopes.get(scopeId);
    if (!scope) return;

    scope.fields.set(field.id, field);

    let group = scope.groups.get(field.group);
    if (!group) {
      group = [];
      scope.groups.set(field.group, group);
    }

    if (!group.includes(field.id)) {
      group.push(field.id);
      group.sort((a, b) => {
        const fa = scope.fields.get(a)!;
        const fb = scope.fields.get(b)!;
        return fa.order - fb.order;
      });
    }

    // Activate first field if nothing active yet
    if (!scope.active) {
      this.activate(scopeId, field.group, field.id);
    }
  }

  unregister(scopeId: string, fieldId: string) {
    const scope = this.scopes.get(scopeId);
    if (!scope) return;

    // Look up group BEFORE deleting the field
    const field = scope.fields.get(fieldId);
    if (field) {
      const group = scope.groups.get(field.group);
      if (group) {
        const idx = group.indexOf(fieldId);
        if (idx !== -1) group.splice(idx, 1);
      }
    }

    scope.fields.delete(fieldId);

    // If the deleted field was active, activate the first remaining field
    if (scope.active?.fieldId === fieldId) {
      scope.active = null;
      for (const [gid] of scope.groups) {
        const fields = scope.groups.get(gid);
        if (fields && fields.length > 0) {
          this.activate(scopeId, gid, fields[0]);
          break;
        }
      }
    }
  }

  activate(scopeId: string, group: string, fieldId: string) {
    const scope = this.scopes.get(scopeId);
    if (!scope) return;
    scope.active = { group, fieldId };
    this.focus(scopeId, fieldId);
  }

  focus(scopeId: string, fieldId: string) {
    const scope = this.scopes.get(scopeId);
    if (!scope) return;
    const field = scope.fields.get(fieldId);
    if (!field || field.disabled) return;

    requestAnimationFrame(() => {
      const el = field.ref.current;
      // Guard: element must exist and still be in the DOM
      if (el && document.contains(el)) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });
  }

  getActive(scopeId: string) {
    return this.scopes.get(scopeId)?.active ?? null;
  }

  handleKey(scopeId: string, key: KeyName): boolean {
    if (!this.isCurrentScope(scopeId)) return false;

    const scope = this.scopes.get(scopeId);
    if (!scope || !scope.active) return false;

    const active = scope.fields.get(scope.active.fieldId);
    if (!active) return false;

    // 1. Let the field's action handle it first
    const actionName = ACTION_MAP[key];
    if (actionName) {
      const handler = active.actions?.[actionName];
      if (handler) {
        const handled = handler();
        if (handled) return true;
      }
    }

    // 2. For grid fields, ArrowDown/Up/Left/Right are handled by the grid's own
    //    actions (registered above). If they fell through, the grid doesn't want
    //    them — so don't do default navigation (which would jump between groups).
    if (active.type === 'grid') {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'ArrowRight' || key === 'ArrowLeft') {
        return false; // let browser handle, or screen-level handler
      }
    }

    // 3. Default engine navigation (Enter/Tab/ShiftTab move between fields)
    return this.defaultNavigation(scope, key);
  }

  private defaultNavigation(scope: Scope, key: KeyName): boolean {
    const active = scope.active!;
    const group = scope.groups.get(active.group);
    if (!group) return false;

    const idx = group.indexOf(active.fieldId);
    if (idx === -1) return false;

    const groups = Array.from(scope.groups.keys());

    switch (key) {
      case 'Enter':
      case 'Tab':
        return this.moveNext(scope, group, idx, groups, active);
      case 'ShiftTab':
        return this.movePrev(scope, group, idx, groups, active);
      case 'ArrowDown':
        // For non-grid fields, ArrowDown acts like Enter (next field)
        return this.moveNext(scope, group, idx, groups, active);
      case 'ArrowUp':
        // For non-grid fields, ArrowUp acts like ShiftTab (prev field)
        return this.movePrev(scope, group, idx, groups, active);
      case 'ArrowRight': {
        // Move to first field of next group
        const nextGroupIdx = groups.indexOf(active.group) + 1;
        if (nextGroupIdx < groups.length) {
          const nextGroup = groups[nextGroupIdx];
          const nextField = scope.groups.get(nextGroup)![0];
          this.activate(nextGroup, nextGroup, nextField);
          return true;
        }
        return false;
      }
      case 'ArrowLeft': {
        // Move to last field of previous group
        const prevGroupIdx = groups.indexOf(active.group) - 1;
        if (prevGroupIdx >= 0) {
          const prevGroup = groups[prevGroupIdx];
          const prevFields = scope.groups.get(prevGroup)!;
          const prevField = prevFields[prevFields.length - 1];
          this.activate(prevGroup, prevGroup, prevField);
          return true;
        }
        return false;
      }
      case 'Escape':
        return false; // let screen handler deal with it
    }
    return false;
  }

  private moveNext(
    scope: Scope,
    group: string[],
    idx: number,
    groups: string[],
    active: { group: string; fieldId: string }
  ): boolean {
    if (idx < group.length - 1) {
      this.activate(active.group, active.group, group[idx + 1]);
      return true;
    }
    const nextGroupIdx = groups.indexOf(active.group) + 1;
    if (nextGroupIdx < groups.length) {
      const nextGroup = groups[nextGroupIdx];
      const nextField = scope.groups.get(nextGroup)![0];
      this.activate(nextGroup, nextGroup, nextField);
      return true;
    }
    return false;
  }

  private movePrev(
    scope: Scope,
    group: string[],
    idx: number,
    groups: string[],
    active: { group: string; fieldId: string }
  ): boolean {
    if (idx > 0) {
      this.activate(active.group, active.group, group[idx - 1]);
      return true;
    }
    const prevGroupIdx = groups.indexOf(active.group) - 1;
    if (prevGroupIdx >= 0) {
      const prevGroup = groups[prevGroupIdx];
      const prevFields = scope.groups.get(prevGroup)!;
      const prevField = prevFields[prevFields.length - 1];
      this.activate(prevGroup, prevGroup, prevField);
      return true;
    }
    return false;
  }
}

export function normalizeKey(e: KeyboardEvent): KeyName | null {
  if (e.key === 'Tab' && e.shiftKey) return 'ShiftTab';
  const key = e.key;
  if (
    [
      'Enter', 'Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft',
      'Escape', 'F2', 'F3', 'F5', 'F6', 'F7', 'F10', 'F12',
    ].includes(key)
  ) {
    return key as KeyName;
  }
  return null;
}
