export interface CompanyDetails {
  id: string;
  name: string;
  address: string;
  phone: string;
  branchCode: string;
  fax: string;
  website: string;
  email: string;
  country: string;
  stateCode: string;
  businessType: string;
  billingSelection: string;
  workingStyle: string;
  dateType: string;
  gstin: string;
  vatNo: string;
  vatExpiry: string;
  drugLicenseNo: string;
  drugLicenseExpiry: string;
  mfgLicenseNo: string;
  localSalesTaxNo: string;
  serviceTaxNo: string;
  foodLicense: string;
  foodLicenseExpiry: string;
  jurisdictionCity: string;
  companyCategory: string;
  taxStructure: string;
  valuationMethod: string;
  financialYear: string;
  dataDirectory: string;
}

export interface ItemMaster {
  id: string;
  // Top Section
  status: string;
  type: string;
  hide: string;
  code: string;
  rackNo: string;
  name: string; // PRODUCT
  packing: string;
  printName: string;
  uom: string; // UNIT
  decimal: string;
  fastSearch: string;
  colorType: string;
  itemType: string;
  company: string;
  salt: string;
  category: string;
  hsnCode: string; // HSN/SAC
  appRemark: string;
  itemMid: string;

  // Bottom Section
  localTax: string; // LOCAL
  centralTax: string; // CENTRAL
  sgstPercent: string;
  cgstPercent: string;
  igstPercent: string;
  mrp: string;
  purchaseRate: string; // P.RATE
  costPerPcs: string; // COST/PCS
  rateA: string;
  rateB: string;
  rateC: string;
  convBox: string;
  convCase: string;
  negativeBilling: string; // NEGATIVE
  minQty: string;
  maxQty: string;
  reorderQty: string;
  days: string;
  volumeDiscount: string;
  volQty: string; // On Qty.
  discountApplicability: string; // DISCOUNT
  itemDisc1: string;
  itemDisc2: string;
  specialDisc: string;
  specialDiscQty: string; // ON QUANTITY
  maxDiscount: string;
  purcDisc: string;
  f6Rate: string; // F6 RATE±
  freeScheme: string; // FREE SCHEME <M>
  validFrom: string;
  validTo: string; // TO
  saleMargin: string;
  purcMargin: string; // PURC-MRG
  mrgType: string;
  minMargin: string; // MINIMUM MARGIN %
  discLess: string; // DISC. LESS
  manufacturer: string; // Manufactur F3
  narcotic: string;
  scheduleH: string;
  scheduleH1: string;

  // Keeping existing for compatibility/simplicity if used elsewhere, but optional
  packSize?: string;
  saltGroup?: string;
  schedule?: string;
  batchRequired?: boolean;
  expiryRequired?: boolean;
  gstPercent?: string;
  defaultDiscount?: string;
  openingStock?: string;
  openingRate?: string;
  minReorderLevel?: string;
}

export interface LedgerMaster {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  ledgerGroup: string; // e.g., 'Sundry Debtors', 'Sundry Creditors'
  openingBalance: string;
  gstin: string;
  // Supplier specific
  contactPerson?: string;
  bankName?: string;
  bankAccount?: string;
  bankIfsc?: string;
  // Customer specific
  creditLimit?: string;
  discountTerms?: string;
  areaRoute?: string;
}

export interface DoctorMaster {
  id: string;
  name: string;
  idNo: string;
  fatherName: string;
  gender: string;
  dob: string;
  joiningDate: string;
  regNo: string;
  chamberNo: string;
  leavingDate: string;
  localAddress: string;
  permanentAddress: string;
  contactNos: string;
  email: string;
  degreeSpeciality: string;
  salaryCommission: string;
  consultationFees: string;
}

export interface RouteMaster {
  id: string;
  routeCode: string;
  routeName: string;
  areaName: string;
  salesmanName: string;
  defaultDiscount: string;
  status: string;
}

export interface SalesmanMaster {
  id: string;
  salesmanCode: string;
  salesmanName: string;
  address: string;
  phone: string;
  email: string;
  commission: string;
  assignedRoutes: string;
  joiningDate: string;
  status: string;
}

export interface GodownMaster {
  id: string;
  godownCode: string;
  godownName: string;
  address: string;
  contactPerson: string;
  phone: string;
  type: string;
  status: string;
}
