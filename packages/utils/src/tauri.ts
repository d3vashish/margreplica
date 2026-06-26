import { invoke } from '@tauri-apps/api/core'

if (typeof window !== 'undefined' && !(window as any).__mock_items) {
  (window as any).__mock_items = [
    {
      id: 1,
      code: 'AMOX250',
      name: 'AMOXICILLIN 250MG',
      hsn_code: '30049099',
      unit: 'Strip',
      category: 'Tablet',
      gst_rate: '12',
      mrp: '45.00',
      purchase_rate: '35.00',
      batch_required: true,
      min_reorder: '10',
      is_active: true
    },
    {
      id: 2,
      code: 'AZEE500',
      name: 'AZITHROMYCIN 500MG',
      hsn_code: '30049099',
      unit: 'Strip',
      category: 'Tablet',
      gst_rate: '12',
      mrp: '120.00',
      purchase_rate: '95.00',
      batch_required: true,
      min_reorder: '5',
      is_active: true
    },
    {
      id: 3,
      code: 'PARA500',
      name: 'PARACETAMOL 500MG',
      hsn_code: '30049099',
      unit: 'Strip',
      category: 'Tablet',
      gst_rate: '12',
      mrp: '15.00',
      purchase_rate: '10.00',
      batch_required: true,
      min_reorder: '50',
      is_active: true
    }
  ];
}

export async function invokeCommand<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (typeof window === 'undefined' || !(window as any).__TAURI_INTERNALS__) {
    console.warn(`[Tauri Mock] invokeCommand called: ${cmd}`, args);
    switch (cmd) {
      case 'list_items': {
        return (window as any).__mock_items as unknown as T;
      }
      case 'create_item': {
        const newItem = {
          id: (window as any).__mock_items.length + 1,
          code: args?.code || null,
          name: args?.name || '',
          hsn_code: args?.hsnCode || null,
          unit: args?.unit || null,
          category: args?.category || null,
          gst_rate: args?.gstRate || null,
          mrp: args?.mrp || null,
          purchase_rate: args?.purchaseRate || null,
          batch_required: args?.batchRequired ?? true,
          min_reorder: args?.minReorder || null,
          is_active: true
        };
        (window as any).__mock_items.push(newItem);
        return newItem as unknown as T;
      }
      case 'update_item': {
        const id = Number(args?.id);
        const existingIdx = (window as any).__mock_items.findIndex((x: any) => x.id === id);
        if (existingIdx !== -1) {
          const updated = {
            ...(window as any).__mock_items[existingIdx],
            code: args?.code !== undefined ? args.code : (window as any).__mock_items[existingIdx].code,
            name: args?.name !== undefined ? args.name : (window as any).__mock_items[existingIdx].name,
            hsn_code: args?.hsnCode !== undefined ? args.hsnCode : (window as any).__mock_items[existingIdx].hsn_code,
            unit: args?.unit !== undefined ? args.unit : (window as any).__mock_items[existingIdx].unit,
            category: args?.category !== undefined ? args.category : (window as any).__mock_items[existingIdx].category,
            gst_rate: args?.gstRate !== undefined ? args.gstRate : (window as any).__mock_items[existingIdx].gst_rate,
            mrp: args?.mrp !== undefined ? args.mrp : (window as any).__mock_items[existingIdx].mrp,
            purchase_rate: args?.purchaseRate !== undefined ? args.purchaseRate : (window as any).__mock_items[existingIdx].purchase_rate,
            batch_required: args?.batchRequired !== undefined ? args.batchRequired : (window as any).__mock_items[existingIdx].batch_required,
            min_reorder: args?.minReorder !== undefined ? args.minReorder : (window as any).__mock_items[existingIdx].min_reorder,
          };
          (window as any).__mock_items[existingIdx] = updated;
          return updated as unknown as T;
        }
        return null as unknown as T;
      }
      case 'delete_item': {
        const id = Number(args?.id);
        (window as any).__mock_items = (window as any).__mock_items.filter((x: any) => x.id !== id);
        return true as unknown as T;
      }
      default:
        return [] as unknown as T;
    }
  }
  return invoke<T>(cmd, args)
}

