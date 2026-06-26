import { api, type ApiItem, type ApiParty, type ApiDoctor, type ApiRoute, type ApiSalesman, type ApiGodown } from './api'
import type { ItemMaster, LedgerMaster, DoctorMaster, RouteMaster, SalesmanMaster, GodownMaster } from '../types/masters'

function apiItemToMaster(a: ApiItem): ItemMaster {
  return {
    id: String(a.id),
    status: 'CONTINUE',
    type: 'NORMAL',
    hide: 'NO',
    code: a.code || '',
    rackNo: '',
    name: a.name,
    packing: a.packSize || '',
    printName: a.name,
    uom: a.unit || 'PCS',
    decimal: 'No',
    fastSearch: '',
    colorType: 'NORMAL',
    itemType: '1 NORMAL',
    company: a.manufacturer || '',
    salt: 'OTHERS',
    category: a.category || 'SALT',
    hsnCode: a.hsnCode || 'OTHERS',
    appRemark: '',
    itemMid: '',

    localTax: 'Taxable',
    centralTax: 'Taxable',
    sgstPercent: '0.00',
    cgstPercent: '0.00',
    igstPercent: '0.00',
    mrp: a.mrp || '0.00',
    purchaseRate: a.purchaseRate || '0.00',
    costPerPcs: '0.00000',
    rateA: '0.00',
    rateB: '0.00',
    rateC: '0.00',
    convBox: '0.000',
    convCase: '0.000',
    negativeBilling: 'No',
    minQty: '0',
    maxQty: '0',
    reorderQty: a.minReorder || '0',
    days: '0',
    volumeDiscount: '0.000',
    volQty: '0.0',
    discountApplicability: 'Applicable',
    itemDisc1: '0.00',
    itemDisc2: '0.00',
    specialDisc: '0.00',
    specialDiscQty: '0.00',
    maxDiscount: '0.00',
    purcDisc: '0.00+ 0.00',
    f6Rate: 'YES',
    freeScheme: '0+ 0',
    validFrom: 'Full Scheme',
    validTo: '',
    saleMargin: '0.000',
    purcMargin: '0.000',
    mrgType: '1 Dst',
    minMargin: '0.000',
    discLess: '0.00',
    manufacturer: '',
    narcotic: 'No',
    scheduleH: 'No',
    scheduleH1: 'No',

    packSize: a.packSize || '',
    saltGroup: a.saltGroup || '',
    schedule: a.schedule || '',
    batchRequired: a.batchRequired ?? true,
    expiryRequired: a.expiryRequired ?? true,
    gstPercent: a.gstRate || '0',
    defaultDiscount: '0',
    openingStock: '0',
    openingRate: '0.00',
    minReorderLevel: a.minReorder || '0',
  }
}

function masterToApi(item: ItemMaster): Partial<ApiItem> {
  return {
    code: item.code || null,
    name: item.name,
    hsnCode: item.hsnCode || null,
    unit: item.uom || null,
    packSize: item.packing || null,
    category: item.category || null,
    manufacturer: item.company || null,
    saltGroup: item.salt || null,
    gstRate: item.sgstPercent || null, // Assuming SGST mapping for now
    mrp: item.mrp || null,
    purchaseRate: item.purchaseRate || null,
    schedule: item.scheduleH !== 'No' ? 'H' : null,
    batchRequired: item.batchRequired ?? true,
    expiryRequired: item.expiryRequired ?? true,
    minReorder: item.reorderQty || null,
  }
}

function apiPartyToMaster(a: ApiParty): LedgerMaster {
  return {
    id: String(a.id),
    name: a.name,
    address: a.address || '',
    phone: a.phone || '',
    email: a.email || '',
    ledgerGroup: a.ledgerGroup || '',
    openingBalance: a.openingBalance || '0',
    gstin: a.gstin || '',
    contactPerson: '',
    bankName: a.bankName || '',
    bankAccount: a.bankAccount || '',
    bankIfsc: a.bankIfsc || '',
    creditLimit: a.creditLimit || undefined,
  }
}

function partyToApi(item: LedgerMaster): Partial<ApiParty> {
  return {
    name: item.name,
    address: item.address || null,
    phone: item.phone || null,
    email: item.email || null,
    ledgerGroup: item.ledgerGroup || null,
    openingBalance: item.openingBalance || '0',
    gstin: item.gstin || null,
    bankName: item.bankName || null,
    bankAccount: item.bankAccount || null,
    bankIfsc: item.bankIfsc || null,
  }
}

function apiDoctorToMaster(a: ApiDoctor): DoctorMaster {
  return {
    id: String(a.id),
    name: a.name,
    idNo: '',
    fatherName: '',
    gender: '',
    dob: '',
    joiningDate: '',
    regNo: a.regNo || '',
    chamberNo: '',
    leavingDate: '',
    localAddress: a.address || '',
    permanentAddress: '',
    contactNos: a.phone || '',
    email: '',
    degreeSpeciality: a.speciality || '',
    salaryCommission: '',
    consultationFees: '',
  }
}

function doctorToApi(item: DoctorMaster): Partial<ApiDoctor> {
  return {
    name: item.name,
    qualification: item.degreeSpeciality || null,
    speciality: item.degreeSpeciality || null,
    regNo: item.regNo || null,
    phone: item.contactNos || null,
    address: item.localAddress || null,
  }
}

function apiRouteToMaster(a: ApiRoute): RouteMaster {
  return {
    id: String(a.id),
    routeCode: a.routeCode || '',
    routeName: a.routeName,
    areaName: a.areaName || '',
    salesmanName: a.salesmanName || '',
    defaultDiscount: a.defaultDiscount || '0',
    status: a.isActive === false ? 'Inactive' : 'Active',
  }
}

function routeToApi(item: RouteMaster): Partial<ApiRoute> {
  return {
    routeCode: item.routeCode || null,
    routeName: item.routeName,
    areaName: item.areaName || null,
    salesmanName: item.salesmanName || null,
    defaultDiscount: item.defaultDiscount || '0',
    isActive: item.status !== 'Inactive',
  }
}

function apiSalesmanToMaster(a: ApiSalesman): SalesmanMaster {
  return {
    id: String(a.id),
    salesmanCode: a.salesmanCode || '',
    salesmanName: a.salesmanName,
    address: a.address || '',
    phone: a.phone || '',
    email: a.email || '',
    commission: a.commission || '0',
    assignedRoutes: a.assignedRoutes || '',
    joiningDate: a.joiningDate || '',
    status: a.isActive === false ? 'Inactive' : 'Active',
  }
}

function salesmanToApi(item: SalesmanMaster): Partial<ApiSalesman> {
  return {
    salesmanCode: item.salesmanCode || null,
    salesmanName: item.salesmanName,
    address: item.address || null,
    phone: item.phone || null,
    email: item.email || null,
    commission: item.commission || '0',
    assignedRoutes: item.assignedRoutes || null,
    joiningDate: item.joiningDate || null,
    isActive: item.status !== 'Inactive',
  }
}

function apiGodownToMaster(a: ApiGodown): GodownMaster {
  return {
    id: String(a.id),
    godownCode: a.godownCode || '',
    godownName: a.godownName,
    address: a.address || '',
    contactPerson: a.contactPerson || '',
    phone: a.phone || '',
    type: a.type || 'Godown',
    status: a.isActive === false ? 'Inactive' : 'Active',
  }
}

function godownToApi(item: GodownMaster): Partial<ApiGodown> {
  return {
    godownCode: item.godownCode || null,
    godownName: item.godownName,
    address: item.address || null,
    contactPerson: item.contactPerson || null,
    phone: item.phone || null,
    type: item.type || null,
    isActive: item.status !== 'Inactive',
  }
}

export async function loadItems(): Promise<ItemMaster[]> {
  const list = await api.items.list()
  return list.map(apiItemToMaster)
}

export async function saveItem(item: ItemMaster): Promise<ItemMaster> {
  const body = masterToApi(item)
  if (item.id && !item.id.startsWith('new-')) {
    const updated = await api.items.update(Number(item.id), body)
    return apiItemToMaster(updated)
  }
  const created = await api.items.create(body)
  return apiItemToMaster(created)
}

export async function deleteItem(id: string): Promise<void> {
  await api.items.delete(Number(id))
}

export async function loadParties(): Promise<LedgerMaster[]> {
  const list = await api.parties.list()
  return list.map(apiPartyToMaster)
}

export async function saveParty(item: LedgerMaster): Promise<LedgerMaster> {
  const body = partyToApi(item)
  if (item.id && !item.id.startsWith('new-')) {
    const updated = await api.parties.update(Number(item.id), body)
    return apiPartyToMaster(updated)
  }
  const created = await api.parties.create(body)
  return apiPartyToMaster(created)
}

export async function deleteParty(id: string): Promise<void> {
  await api.parties.delete(Number(id))
}

export async function deleteDoctor(id: string): Promise<void> {
  await api.doctors.delete(Number(id))
}

export async function loadDoctors(): Promise<DoctorMaster[]> {
  const list = await api.doctors.list()
  return list.map(apiDoctorToMaster)
}

export async function loadRoutes(): Promise<RouteMaster[]> {
  try {
    const list = await api.routes.list()
    return list.map(apiRouteToMaster)
  } catch {
    return []
  }
}

export async function saveRoute(item: RouteMaster): Promise<RouteMaster> {
  const body = routeToApi(item)
  if (item.id && !item.id.startsWith('new-')) {
    const updated = await api.routes.update(Number(item.id), body)
    return apiRouteToMaster(updated)
  }
  const created = await api.routes.create(body)
  return apiRouteToMaster(created)
}

export async function deleteRoute(id: string): Promise<void> {
  await api.routes.delete(Number(id))
}

export async function loadSalesmen(): Promise<SalesmanMaster[]> {
  try {
    const list = await api.salesmen.list()
    return list.map(apiSalesmanToMaster)
  } catch {
    return []
  }
}

export async function saveSalesman(item: SalesmanMaster): Promise<SalesmanMaster> {
  const body = salesmanToApi(item)
  if (item.id && !item.id.startsWith('new-')) {
    const updated = await api.salesmen.update(Number(item.id), body)
    return apiSalesmanToMaster(updated)
  }
  const created = await api.salesmen.create(body)
  return apiSalesmanToMaster(created)
}

export async function deleteSalesman(id: string): Promise<void> {
  await api.salesmen.delete(Number(id))
}

export async function loadGodowns(): Promise<GodownMaster[]> {
  try {
    const list = await api.godowns.list()
    return list.map(apiGodownToMaster)
  } catch {
    return []
  }
}

export async function saveGodown(item: GodownMaster): Promise<GodownMaster> {
  const body = godownToApi(item)
  if (item.id && !item.id.startsWith('new-')) {
    const updated = await api.godowns.update(Number(item.id), body)
    return apiGodownToMaster(updated)
  }
  const created = await api.godowns.create(body)
  return apiGodownToMaster(created)
}

export async function deleteGodown(id: string): Promise<void> {
  await api.godowns.delete(Number(id))
}

export async function saveDoctor(item: DoctorMaster): Promise<DoctorMaster> {
  const body = doctorToApi(item)
  if (item.id && !item.id.startsWith('new-')) {
    const updated = await api.doctors.update(Number(item.id), body)
    return apiDoctorToMaster(updated)
  }
  const created = await api.doctors.create(body)
  return apiDoctorToMaster(created)
}
