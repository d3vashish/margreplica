import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { MargSelect } from '../../components/MargSelect';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { loadItems, saveItem, deleteItem } from '../../lib/masters';
import type { ItemMaster } from '../../types/masters';

interface ItemMasterScreenProps {
  onClose: () => void;
}

export const ItemMasterScreen: React.FC<ItemMasterScreenProps> = ({ onClose }) => {
  const [items, setItems] = useState<ItemMaster[]>([]);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadItems().then((list) => { setItems(list); setLoading(false) })
  }, []);

  const filtered = useMemo(() =>
    items.filter((i) => i.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [items, searchTerm]
  );

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = filtered[parseInt(idx)]
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = filtered[parseInt(idx)]
    if (target) {
      await deleteItem(target.id);
      setItems((prev) => prev.filter((x) => x.id !== target.id));
    }
  };

  const handleSave = async (item: ItemMaster) => {
    const saved = await saveItem(item);
    if (editingId) {
      setItems((prev) => prev.map((i) => (i.id === editingId ? saved : i)));
    } else {
      setItems((prev) => [...prev, saved]);
    }
    setView('list');
  };

  if (view === 'list') {
    return (
      <MasterListLayout
        title="ITEM / PRODUCT MASTER"
        appLabel="Marg ERP 9+ — Masters > Inventory Master > Item Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={filtered.length}
        onSearchChange={setSearchTerm}
        renderList={(_searchTerm, selectedIndex) => {
          const columns = [
            { key: 'code', label: 'Code', width: 80 },
            { key: 'name', label: 'Product Name', width: 250 },
            { key: 'packing', label: 'Packing', width: 100 },
            { key: 'company', label: 'Company', width: 150 },
            { key: 'stock', label: 'Stock', width: 80, align: 'right' as const },
            { key: 'mrp', label: 'MRP', width: 80, align: 'right' as const },
          ];

          const rows = filtered.map((item, i) => ({
            id: item.id,
            cells: {
              code: item.code,
              name: item.name,
              packing: item.packing,
              company: item.company,
              stock: item.openingStock || '0',
              mrp: item.mrp,
            },
            isFocused: i === selectedIndex,
          }));

          const selectedItem = filtered[selectedIndex];

          return (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ flex: 1, overflow: 'auto' }}>
                <MargTable
                  columns={columns}
                  rows={rows}
                  emptyRowCount={15 - rows.length}
                  headerBackground="blue"
                />
              </div>
              
              {/* Bottom Details Panel */}
              <div style={{
                height: '130px',
                background: '#e0f2f1',
                borderTop: '1px solid #4a90e2',
                display: 'flex',
                fontFamily: 'var(--marg-font-mono)',
                fontSize: '13px',
                padding: '6px 8px',
                color: '#004d40'
              }}>
                {/* Column 1 */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <div><span style={{width: 85, display: 'inline-block'}}>PurRate:</span>{selectedItem?.purchaseRate || '0.00'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Cost   :</span>{selectedItem?.costPerPcs || '0.00'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Margin%:</span>{selectedItem?.purcMargin || '0.00'}</div>
                  <div style={{ height: 14 }} />
                  <div><span style={{width: 85, display: 'inline-block'}}>Margin%:</span>{selectedItem?.saleMargin || '0.00'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>PurDeal:</span>{selectedItem?.freeScheme || ''}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>PurDisc:</span>{selectedItem?.purcDisc || ''}</div>
                </div>
                {/* Column 2 */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <div><span style={{width: 85, display: 'inline-block'}}>M.R.P. :</span>{selectedItem?.mrp || '0.00'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Rate-A :</span>{selectedItem?.rateA || '0.00'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Tax-T  :</span>{selectedItem?.igstPercent || '0.00'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>F.Rate :</span>{selectedItem?.f6Rate || '0.00'}</div>
                  <div style={{ height: 14 }} />
                  <div><span style={{width: 85, display: 'inline-block'}}>Deal[F]:</span></div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Scheme :</span>0  0</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>P.Sch. :</span>0</div>
                </div>
                {/* Column 3 */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <span style={{width: 85, display: 'inline-block'}}>Company:</span>{selectedItem?.company || ''}
                  </div>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <span style={{width: 85, display: 'inline-block'}}>Salt   :</span>{selectedItem?.salt || ''}
                  </div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Categor:</span>{selectedItem?.category || ''}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Mfr.   :</span>{selectedItem?.manufacturer || ''}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Conv.  :</span>{selectedItem?.convBox || '0'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Rack No:</span>{selectedItem?.rackNo || ''}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>PRINT N:</span></div>
                </div>
                {/* Column 4 */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, position: 'relative' }}>
                  <div><span style={{width: 85, display: 'inline-block'}}>HSN/SAC:</span>{selectedItem?.hsnCode || ''}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>Stock  :</span>{selectedItem?.openingStock || '0'}</div>
                  <div><span style={{width: 85, display: 'inline-block'}}>BOX    :</span>0</div>
                  
                  {/* Right aligned icons - static for demo */}
                  <div style={{ position: 'absolute', right: 0, bottom: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                     <div style={{ background: '#0078d7', color: 'white', width: 16, height: 16, textAlign: 'center', lineHeight: '16px', borderRadius: 2, cursor: 'pointer', fontSize: 14 }}>+</div>
                     <div style={{ background: '#0078d7', color: 'white', width: 16, height: 16, textAlign: 'center', lineHeight: '16px', borderRadius: 2, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' }}>i</div>
                  </div>
                </div>
              </div>
            </div>
          );
        }}
      />
    );
  }

  return <ItemForm item={items.find((i) => i.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface ItemFormProps {
  item?: ItemMaster;
  onSave: (item: ItemMaster) => void;
  onCancel: () => void;
}

const ItemForm: React.FC<ItemFormProps> = ({ item, onSave, onCancel }) => {
  const [formData, setFormData] = useState<ItemMaster>(
    item || {
      id: '',
      status: 'CONTINUE', type: 'NORMAL', hide: 'NO', code: '', rackNo: '',
      name: '', packing: '', printName: '', uom: 'PCS', decimal: 'Yes',
      fastSearch: '', colorType: 'NORMAL', itemType: '1 NORMAL',
      company: 'E.MERK PVT.LTD.', salt: 'OTHERS', category: 'SALT', hsnCode: '12345678',
      appRemark: '', itemMid: '',

      localTax: 'Taxable', centralTax: 'Taxable',
      sgstPercent: '9.00', cgstPercent: '9.00', igstPercent: '18.00',
      mrp: '0.00', purchaseRate: '0.00', costPerPcs: '0.00000',
      rateA: '0.00', rateB: '0.00', rateC: '0.00',
      convBox: '0.000', convCase: '0.000', negativeBilling: 'No',
      minQty: '0', maxQty: '0', reorderQty: '0', days: '0',
      volumeDiscount: '0.000', volQty: '0.0', discountApplicability: 'Applicable',
      itemDisc1: '0.00', itemDisc2: '0.00', specialDisc: '0.00', specialDiscQty: '0.00',
      maxDiscount: '0.00', purcDisc: '0.00+ 0.00', f6Rate: 'YES',
      freeScheme: '0+ 0', validFrom: 'Full Scheme', validTo: '',
      saleMargin: '0.000', purcMargin: '0.000', mrgType: '1 Dst',
      minMargin: '0.000', discLess: '0.00', manufacturer: '',
      narcotic: 'No', scheduleH: 'No', scheduleH1: 'No',
    }
  );

  const [dropdowns, setDropdowns] = useState({ company: 'Yes', salt: 'Yes', category: 'No', hsn: 'Yes' });
  const [modalOpen, setModalOpen] = useState<'company'|'salt'|'hsn'|null>(null);
  const [modalSelectedIndex, setModalSelectedIndex] = useState(0);
  const [modalSearchTerm, setModalSearchTerm] = useState('');

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);

  const fieldList = [
    'f-status', 'f-type', 'f-hide', 'f-code', 'f-rackNo', 'f-name', 'f-packing',
    'f-printName', 'f-uom', 'f-decimal', 'f-fastSearch', 'f-colorType', 'f-itemType',
    'f-company', 'f-salt', 'f-category', 'f-hsnCode', 'f-appRemark', 'f-itemMid',
    
    'f-localTax', 'f-centralTax', 'f-sgst', 'f-cgst', 'f-igst',
    'f-mrp', 'f-prate', 'f-cost', 'f-rateA', 'f-rateB', 'f-rateC',
    'f-convBox', 'f-convCase', 'f-negative', 'f-minQty', 'f-maxQty', 'f-reorder', 'f-days',
    'f-volDisc', 'f-volQty', 'f-discApp', 'f-itemDisc1', 'f-itemDisc2',
    'f-spcDisc', 'f-spcQty', 'f-maxDisc', 'f-purcDisc', 'f-f6Rate',
    'f-freeScheme', 'f-validFrom', 'f-validTo', 'f-saleMargin', 'f-purcMargin', 'f-mrgType',
    'f-minMargin', 'f-discLess', 'f-mfg', 'f-narcotic', 'f-scheduleH', 'f-scheduleH1'
  ];

  const focus = useFieldFocus(fieldList);

  const [companyList, setCompanyList] = useState<string[]>(['E.MERK PVT.LTD.', 'ELDER INDIA', 'GLAXO INDIA LIMITED', 'GLEZO ABBOT', 'PHIZER LIMITED.']);
  
  useEffect(() => {
    import('../../lib/api').then(({ api }) => {
      api.manufacturers.list().then(list => {
        if (list.length > 0) {
          // Merge hardcoded with database items and remove duplicates
          const dbNames = list.map(m => m.name.toUpperCase());
          setCompanyList(prev => Array.from(new Set([...prev, ...dbNames])));
        }
      });
    });
  }, []);

  const [saltList, setSaltList] = useState(['OTHERS', 'PARACETAMOL']);
  const [hsnList, setHsnList] = useState([
    { code: '12345436', desc: '9+9+18 G' },
    { code: '98765424', desc: '14+14+28 G' },
    { code: 'OTHERS', desc: '0+0+0 G' },
  ]);

  const filteredCompanyList = useMemo(() => companyList.filter(c => c.toLowerCase().includes(modalSearchTerm.toLowerCase())), [companyList, modalSearchTerm]);
  const filteredSaltList = useMemo(() => saltList.filter(c => c.toLowerCase().includes(modalSearchTerm.toLowerCase())), [saltList, modalSearchTerm]);
  const filteredHsnList = useMemo(() => hsnList.filter(c => c.code.toLowerCase().includes(modalSearchTerm.toLowerCase()) || c.desc.toLowerCase().includes(modalSearchTerm.toLowerCase())), [hsnList, modalSearchTerm]);

  useEffect(() => {
    if (!modalOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      e.stopPropagation();
      
      const currentList = modalOpen === 'company' ? filteredCompanyList : modalOpen === 'salt' ? filteredSaltList : filteredHsnList;
      const listLength = currentList.length;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setModalSelectedIndex(prev => listLength ? (prev + 1) % listLength : 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setModalSelectedIndex(prev => listLength ? (prev - 1 + listLength) % listLength : 0);
      } else if (e.key === 'Enter') {
         e.preventDefault();
         if (listLength > 0) {
           if (modalOpen === 'company') setFormData(f => ({ ...f, company: filteredCompanyList[modalSelectedIndex] as string }));
           if (modalOpen === 'salt') setFormData(f => ({ ...f, salt: filteredSaltList[modalSelectedIndex] as string }));
           if (modalOpen === 'hsn') setFormData(f => ({ ...f, hsnCode: (filteredHsnList[modalSelectedIndex] as any).code }));
         }
         setModalOpen(null);
         focus.advance();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setModalOpen(null);
      } else if (e.key === 'F2') {
        e.preventDefault();
        const newName = prompt(`Add New ${modalOpen === 'company' ? 'Company' : modalOpen === 'salt' ? 'Salt' : 'HSN/SAC'}:`);
        if (newName && newName.trim()) {
          const upperName = newName.trim().toUpperCase();
          if (modalOpen === 'company') {
            setCompanyList(prev => [...prev, upperName]);
            setFormData(f => ({ ...f, company: upperName }));
            // Also store it in the actual SQLite database so it persists!
            import('../../lib/api').then(({ api }) => {
              api.manufacturers.create({ name: upperName }).catch(console.error);
            });
          }
          if (modalOpen === 'salt') {
            setSaltList(prev => [...prev, upperName]);
            setFormData(f => ({ ...f, salt: upperName }));
          }
          if (modalOpen === 'hsn') {
            setHsnList(prev => [...prev, { code: upperName, desc: 'NEW HSN' }]);
            setFormData(f => ({ ...f, hsnCode: upperName }));
          }
          setModalOpen(null);
          focus.advance();
        }
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setModalSearchTerm(s => s.slice(0, -1));
        setModalSelectedIndex(0);
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setModalSearchTerm(s => s + e.key);
        setModalSelectedIndex(0);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [modalOpen, modalSelectedIndex, filteredCompanyList, filteredSaltList, filteredHsnList, focus]);

  const handleLastItemKeyDown = useCallback((e: React.KeyboardEvent<HTMLElement>) => {
    const key = e.key
    if (key === 'Enter' || key === 'NumpadEnter' || key === 'Return') {
      e.preventDefault()
      onSave(formData)
    } else {
      focus.handleKeyDown(e as any)
    }
  }, [focus, formData, onSave]);

  const handleDropdownKeyDown = (field: 'company'|'salt'|'hsn', e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setModalSearchTerm('');
      setModalSelectedIndex(0);
      setModalOpen(field);
    } else {
      focus.handleKeyDown(e as any);
    }
  };

  useFormScreen({
    scope: 'form',
    mode: item ? 'EDIT' : 'INSERT',
    commands: useMemo(() => [
      { id: 'item.save', label: 'Save', shortcut: 'ctrl+w', scope: 'form', allowInInput: true, action: handleSave },
      { id: 'item.save-end', label: 'Save (End)', shortcut: 'End', scope: 'form', allowInInput: true, action: handleSave },
      { id: 'item.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'form', allowInInput: true, action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof ItemMaster) => (value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <WorkAreaScreenFrame title={item ? "MODIFY PRODUCT" : "NEW PRODUCT"} appLabel="Marg ERP 9+ — Masters > Inventory Master" onClose={onCancel}>
      <div style={{ flex: 1, background: 'var(--marg-bg-main)', display: 'flex', flexDirection: 'column', padding: 4, fontFamily: 'var(--marg-font-mono)', fontSize: 'var(--marg-font-size-sm)', position: 'relative' }}>
        
        {/* TOP SECTION */}
        <div style={{ borderBottom: '1px solid #b9b9b9', padding: '10px 20px', minHeight: 220, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <MargSelect label="STATUS" labelWidth={70} id="f-status" value={formData.status} onChange={handleChange('status')} options={['CONTINUE', 'CLOSE']} width={100} onKeyDown={focus.handleKeyDown} />
            <MargSelect label="TYPE" labelWidth={50} id="f-type" value={formData.type} onChange={handleChange('type')} options={['NORMAL', 'PROHIBITED']} width={100} onKeyDown={focus.handleKeyDown} />
            <div style={{flex:1}}></div>
            <MargSelect label="HIDE" labelWidth={50} id="f-hide" value={formData.hide} onChange={handleChange('hide')} options={['NO', 'YES']} width={60} onKeyDown={focus.handleKeyDown} />
          </div>
          
          <div style={{ display: 'flex', gap: 40, marginTop: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <MargInput label="CODE" labelWidth={110} id="f-code" value={formData.code} onChange={handleChange('code')} width={120} onKeyDown={focus.handleKeyDown} />
              <MargInput label="PRODUCT" labelWidth={110} id="f-name" value={formData.name} onChange={handleChange('name')} width={280} onKeyDown={focus.handleKeyDown} />
              <MargInput label="PRINT NAME" labelWidth={110} id="f-printName" value={formData.printName} onChange={handleChange('printName')} width={280} onKeyDown={focus.handleKeyDown} />
              <MargInput label="UNIT" labelWidth={110} id="f-uom" value={formData.uom} onChange={handleChange('uom')} width={80} onKeyDown={focus.handleKeyDown} />
              <MargInput label="FAST SEARCH" labelWidth={110} id="f-fastSearch" value={formData.fastSearch} onChange={handleChange('fastSearch')} width={120} onKeyDown={focus.handleKeyDown} />
              
              <MargSelect label="COLOR TYPE" labelWidth={110} id="f-colorType" value={formData.colorType} onChange={handleChange('colorType')} options={['NORMAL', 'RED']} width={120} onKeyDown={focus.handleKeyDown} />
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MargSelect label="COMPANY" labelWidth={110} id="f-company" value={dropdowns.company} onChange={(v) => setDropdowns(d => ({...d, company: v}))} options={['Yes', 'No']} width={60} onKeyDown={(e) => handleDropdownKeyDown('company', e)} />
                <span style={{color: '#000', fontWeight: 'bold'}}>{formData.company}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MargSelect label="SALT" labelWidth={110} id="f-salt" value={dropdowns.salt} onChange={(v) => setDropdowns(d => ({...d, salt: v}))} options={['Yes', 'No']} width={60} onKeyDown={(e) => handleDropdownKeyDown('salt', e)} />
                <span style={{color: '#000', fontWeight: 'bold'}}>{formData.salt}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MargSelect label="CATEGORY" labelWidth={110} id="f-category" value={dropdowns.category} onChange={(v) => setDropdowns(d => ({...d, category: v}))} options={['Yes', 'No']} width={60} onKeyDown={focus.handleKeyDown} />
                <span style={{color: '#000', fontWeight: 'bold'}}>{formData.category}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MargSelect label="HSN/SAC" labelWidth={110} id="f-hsnCode" value={dropdowns.hsn} onChange={(v) => setDropdowns(d => ({...d, hsn: v}))} options={['Yes', 'No']} width={60} onKeyDown={(e) => handleDropdownKeyDown('hsn', e)} />
                <span style={{color: '#000', fontWeight: 'bold'}}>{formData.hsnCode}</span>
              </div>
              <MargInput label="APP REMARK" labelWidth={110} id="f-appRemark" value={formData.appRemark} onChange={handleChange('appRemark')} width={200} onKeyDown={focus.handleKeyDown} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <MargInput label="RACK NO." labelWidth={100} id="f-rackNo" value={formData.rackNo} onChange={handleChange('rackNo')} width={120} onKeyDown={focus.handleKeyDown} />
              <MargInput label="PACKING" labelWidth={100} id="f-packing" value={formData.packing} onChange={handleChange('packing')} width={120} onKeyDown={focus.handleKeyDown} />
              <div style={{ height: 26 }}></div>
              <MargSelect label="DECIMAL" labelWidth={100} id="f-decimal" value={formData.decimal} onChange={handleChange('decimal')} options={['Yes', 'No']} width={60} onKeyDown={focus.handleKeyDown} />
              <div style={{ height: 26 }}></div>
              <MargSelect label="ITEM TYPE" labelWidth={100} id="f-itemType" value={formData.itemType} onChange={handleChange('itemType')} options={['1 NORMAL', '2 NARCOTIC']} width={120} onKeyDown={focus.handleKeyDown} />
              <div style={{ height: 26 * 4 + 40 }}></div>
              <MargInput label="ITEM MID" labelWidth={100} id="f-itemMid" value={formData.itemMid} onChange={handleChange('itemMid')} width={100} onKeyDown={focus.handleKeyDown} />
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION */}
        <div style={{ padding: '10px 20px', display: 'grid', gridTemplateColumns: '320px 320px 320px', gap: '4px 20px', flex: 1, overflowY: 'auto', alignContent: 'start' }}>
            {/* Col 1 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <MargSelect label="LOCAL" labelWidth={140} id="f-localTax" value={formData.localTax} onChange={handleChange('localTax')} options={['Taxable', 'Exempted']} width={100} onKeyDown={focus.handleKeyDown} />
              <MargSelect label="CENTRAL" labelWidth={140} id="f-centralTax" value={formData.centralTax} onChange={handleChange('centralTax')} options={['Taxable', 'Exempted']} width={100} onKeyDown={focus.handleKeyDown} />
              <MargInput label="M.R.P." labelWidth={140} id="f-mrp" value={formData.mrp} onChange={handleChange('mrp')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Rate-A" labelWidth={140} id="f-rateA" value={formData.rateA} onChange={handleChange('rateA')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="CONV.BOX" labelWidth={140} id="f-convBox" value={formData.convBox} onChange={handleChange('convBox')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="MINIMUM QTY." labelWidth={140} id="f-minQty" value={formData.minQty} onChange={handleChange('minQty')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="VOLUME DISCOUNT" labelWidth={140} id="f-volDisc" value={formData.volumeDiscount} onChange={handleChange('volumeDiscount')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="ITEM DISC-1" labelWidth={140} id="f-itemDisc1" value={formData.itemDisc1} onChange={handleChange('itemDisc1')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="SPECIAL DISC." labelWidth={140} id="f-spcDisc" value={formData.specialDisc} onChange={handleChange('specialDisc')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <div style={{display:'flex', alignItems:'center'}}>
                <MargInput label="MAXIMUM DISCOUNT" labelWidth={140} id="f-maxDisc" value={formData.maxDiscount} onChange={handleChange('maxDiscount')} width={60} align="right" onKeyDown={focus.handleKeyDown} />
                <span style={{marginLeft: 4, fontFamily: 'var(--marg-font-mono)'}}>%</span>
              </div>
              <MargInput label="FREE SCHEME <M>" labelWidth={140} id="f-freeScheme" value={formData.freeScheme} onChange={handleChange('freeScheme')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="SALE MARGIN" labelWidth={140} id="f-saleMargin" value={formData.saleMargin} onChange={handleChange('saleMargin')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="MINIMUM MARGIN %" labelWidth={140} id="f-minMargin" value={formData.minMargin} onChange={handleChange('minMargin')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargSelect label="NARCOTIC" labelWidth={140} id="f-narcotic" value={formData.narcotic} onChange={handleChange('narcotic')} options={['No', 'Yes']} width={60} onKeyDown={focus.handleKeyDown} />
            </div>

            {/* Col 2 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <MargInput label="SGST %" labelWidth={110} id="f-sgst" value={formData.sgstPercent} onChange={handleChange('sgstPercent')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="IGST %" labelWidth={110} id="f-igst" value={formData.igstPercent} onChange={handleChange('igstPercent')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="P.RATE" labelWidth={110} id="f-prate" value={formData.purchaseRate} onChange={handleChange('purchaseRate')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Rate-B" labelWidth={110} id="f-rateB" value={formData.rateB} onChange={handleChange('rateB')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="CONV.CAS" labelWidth={110} id="f-convCase" value={formData.convCase} onChange={handleChange('convCase')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="MAXIMUM QTY." labelWidth={110} id="f-maxQty" value={formData.maxQty} onChange={handleChange('maxQty')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="ON QTY." labelWidth={110} id="f-volQty" value={formData.volQty} onChange={handleChange('volQty')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="DISC-2" labelWidth={110} id="f-itemDisc2" value={formData.itemDisc2} onChange={handleChange('itemDisc2')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="ON QUANTITY" labelWidth={110} id="f-spcQty" value={formData.specialDiscQty} onChange={handleChange('specialDiscQty')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="PURC.DISC." labelWidth={110} id="f-purcDisc" value={formData.purcDisc} onChange={handleChange('purcDisc')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargSelect label="VALID FROM" labelWidth={110} id="f-validFrom" value={formData.validFrom} onChange={handleChange('validFrom')} options={['Full Scheme', 'No Scheme']} width={100} onKeyDown={focus.handleKeyDown} />
              <MargInput label="PURC-MRG" labelWidth={110} id="f-purcMargin" value={formData.purcMargin} onChange={handleChange('purcMargin')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="DISC. LESS" labelWidth={110} id="f-discLess" value={formData.discLess} onChange={handleChange('discLess')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargSelect label="SCHEDULE H" labelWidth={110} id="f-scheduleH" value={formData.scheduleH} onChange={handleChange('scheduleH')} options={['No', 'Yes']} width={60} onKeyDown={focus.handleKeyDown} />
            </div>

            {/* Col 3 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <MargInput label="CGST %" labelWidth={100} id="f-cgst" value={formData.cgstPercent} onChange={handleChange('cgstPercent')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <div style={{ height: 28 }}></div>
              <MargInput label="COST/" labelWidth={100} id="f-cost" value={formData.costPerPcs} onChange={handleChange('costPerPcs')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Rate-C" labelWidth={100} id="f-rateC" value={formData.rateC} onChange={handleChange('rateC')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargSelect label="NEGATIVE" labelWidth={100} id="f-negative" value={formData.negativeBilling} onChange={handleChange('negativeBilling')} options={['No', 'Yes']} width={60} onKeyDown={focus.handleKeyDown} />
              <div style={{display:'flex', gap: 8, alignItems: 'center'}}>
                 <MargInput label="REORDER QTY." labelWidth={100} id="f-reorder" value={formData.reorderQty} onChange={handleChange('reorderQty')} width={60} align="right" onKeyDown={focus.handleKeyDown} />
                 <MargInput label="DAYS" labelWidth={40} id="f-days" value={formData.days} onChange={handleChange('days')} width={40} align="right" onKeyDown={focus.handleKeyDown} />
              </div>
              <MargSelect label="DISCOUNT" labelWidth={100} id="f-discApp" value={formData.discountApplicability} onChange={handleChange('discountApplicability')} options={['Applicable', 'Not Applicable']} width={100} onKeyDown={focus.handleKeyDown} />
              <div style={{ height: 28 * 2 + 10}}></div>
              <MargSelect label="F6/RATE±" labelWidth={100} id="f-f6Rate" value={formData.f6Rate} onChange={handleChange('f6Rate')} options={['YES', 'NO']} width={60} onKeyDown={focus.handleKeyDown} />
              <MargInput label="TO" labelWidth={100} id="f-validTo" value={formData.validTo} onChange={handleChange('validTo')} width={80} align="right" onKeyDown={focus.handleKeyDown} />
              <MargSelect label="MRG-TYPE" labelWidth={100} id="f-mrgType" value={formData.mrgType} onChange={handleChange('mrgType')} options={['1 Dst', '2 W/S']} width={80} onKeyDown={focus.handleKeyDown} />
              <MargInput label="MANUFACTUR F3" labelWidth={100} id="f-mfg" value={formData.manufacturer} onChange={handleChange('manufacturer')} width={120} onKeyDown={focus.handleKeyDown} />
              <div style={{display:'flex', gap: 8, alignItems: 'center'}}>
                 <MargSelect label="SCHEDULE H1" labelWidth={100} id="f-scheduleH1" value={formData.scheduleH1} onChange={handleChange('scheduleH1')} options={['No', 'Yes']} width={60} onKeyDown={focus.handleKeyDown} />
                 <select style={{width: 80, height: 24, fontFamily: 'var(--marg-font-ui)'}}><option>Normal</option></select>
              </div>
            </div>
        </div>

        {/* Status Bar */}
        <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid #888', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
          <span><strong>F2</strong>-New <strong>F3</strong>-Modify <strong>Del</strong>-Delete <strong>?</strong>-Search <strong>Tab</strong>-Multiple Select</span>
        </div>

        {/* Modals Overlay */}
        {modalOpen && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ background: '#e8ecf8', border: '2px solid #2f5644', width: 400, boxShadow: '4px 4px 0px rgba(0,0,0,0.5)' }}>
              <div style={{ background: '#2f5644', color: '#fff', padding: '4px 8px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                <span>{modalOpen === 'company' ? 'COMPANY' : modalOpen === 'salt' ? 'SALT' : 'SELECT HSN/SAC'} <span style={{fontSize: 10, color: '#aaa', marginLeft: 8}}>(F2 to Add New)</span></span>
                <span>{modalSearchTerm}</span>
              </div>
              <div style={{ padding: 10, minHeight: 200, display: 'flex', flexDirection: 'column' }}>
                {modalOpen === 'company' && filteredCompanyList.map((c, i) => (
                  <div key={c} style={i === modalSelectedIndex ? {background: '#2f5644', color:'#fff'} : {}}>{c}</div>
                ))}
                {modalOpen === 'salt' && filteredSaltList.map((c, i) => (
                  <div key={c} style={i === modalSelectedIndex ? {background: '#2f5644', color:'#fff'} : {}}>{c}</div>
                ))}
                {modalOpen === 'hsn' && filteredHsnList.map((c, i) => (
                  <div key={c.code} style={{display:'flex', justifyContent:'space-between', ...(i === modalSelectedIndex ? {background: '#2f5644', color:'#fff'} : {})}}>
                    <span>{c.code}</span><span>{c.desc}</span>
                  </div>
                ))}
                <div style={{flex: 1}}></div>
                <div style={{ alignSelf: 'flex-end', marginTop: 20 }}>
                  <button 
                    onClick={() => {
                       const currentList = modalOpen === 'company' ? filteredCompanyList : modalOpen === 'salt' ? filteredSaltList : filteredHsnList;
                       if (currentList.length > 0) {
                         if (modalOpen === 'company') setFormData(f => ({ ...f, company: filteredCompanyList[modalSelectedIndex] as string }));
                         if (modalOpen === 'salt') setFormData(f => ({ ...f, salt: filteredSaltList[modalSelectedIndex] as string }));
                         if (modalOpen === 'hsn') setFormData(f => ({ ...f, hsnCode: (filteredHsnList[modalSelectedIndex] as any).code }));
                       }
                       setModalOpen(null);
                       focus.advance();
                    }}
                    style={{ background: '#ddd', border: '2px solid #888', padding: '10px 20px', fontSize: 20, fontWeight: 'bold', cursor: 'pointer', boxShadow: 'inset 1px 1px 0 #fff, inset -1px -1px 0 #666' }}
                  >
                    Enter
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 24, marginBottom: 16 }}>
          <button
            onClick={handleSave}
            tabIndex={-1}
            style={{
              background: '#8b0000',
              color: '#ffffff',
              border: '1px solid #600',
              padding: '6px 32px',
              fontSize: 'var(--marg-font-size-base)',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '2px 2px 0px rgba(0,0,0,0.2)',
            }}
          >
            Save (End)
          </button>
          <button
            onClick={onCancel}
            tabIndex={-1}
            style={{
              background: '#d4d0c8',
              color: '#000000',
              border: '1px solid var(--marg-border)',
              padding: '6px 32px',
              fontSize: 'var(--marg-font-size-base)',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '2px 2px 0px rgba(0,0,0,0.2)',
            }}
          >
            Cancel (Esc)
          </button>
        </div>

      </div>
    </WorkAreaScreenFrame>
  );
};
