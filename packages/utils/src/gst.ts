export interface GstBreakdown {
  taxableValue: number
  gstRate: number
  cgst: number
  sgst: number
  igst: number
  totalGst: number
}

export function calculateGst(
  qty: number,
  rate: number,
  discountPct: number,
  gstRate: number,
  isInterState: boolean
): GstBreakdown {
  const taxableValue = qty * rate * (1 - discountPct / 100)
  const totalGst = taxableValue * (gstRate / 100)

  if (isInterState) {
    return {
      taxableValue,
      gstRate,
      cgst: 0,
      sgst: 0,
      igst: totalGst,
      totalGst,
    }
  }

  return {
    taxableValue,
    gstRate,
    cgst: totalGst / 2,
    sgst: totalGst / 2,
    igst: 0,
    totalGst,
  }
}
