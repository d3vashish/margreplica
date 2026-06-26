-- MargReplica 002 — Demo seed data
-- Minimal test scenario for keyboard-driven sale entry

-- Parties (customers)
INSERT OR IGNORE INTO parties (id, type, name, gstin, state, ledger_group, credit_days)
VALUES
  (1, 'customer', 'City Medicals', '27AABCU9603R1ZM', 'Maharashtra', 'Sundry Debtors', 30),
  (2, 'customer', 'HealthFirst Pharmacy', '27AADCH4890N1Z5', 'Maharashtra', 'Sundry Debtors', 15),
  (3, 'customer', 'Wellness Drug House', '09AAACW1234F1Z8', 'Uttar Pradesh', 'Sundry Debtors', 45),
  (4, 'supplier', 'MediSupply India Pvt Ltd', '27AABCM1234E1Z9', 'Maharashtra', 'Sundry Creditors', 60),
  (5, 'supplier', 'Pharma Distributors Corp', '27AABPD5678F1Z2', 'Maharashtra', 'Sundry Creditors', 30);

-- Items (pharma products)
INSERT OR IGNORE INTO items (id, code, name, hsn_code, unit, gst_rate, mrp, purchase_rate, sale_rate, schedule)
VALUES
  (1, 'PARA500', 'Paracetamol 500mg Tab', '3004', 'Strip', '12', '60.00', '42.00', '50.00', 'H'),
  (2, 'AMOX250', 'Amoxicillin 250mg Cap', '3004', 'Strip', '12', '95.00', '68.00', '82.00', 'H'),
  (3, 'CETI10', 'Cetirizine 10mg Tab', '3004', 'Strip', '12', '45.00', '28.00', '38.00', 'O'),
  (4, 'PANT40', 'Pantoprazole 40mg Tab', '3004', 'Strip', '12', '120.00', '85.00', '105.00', 'H'),
  (5, 'METF500', 'Metformin 500mg Tab', '3004', 'Strip', '12', '75.00', '52.00', '65.00', 'H'),
  (6, 'AZI500', 'Azithromycin 500mg Tab', '3004', 'Strip', '12', '180.00', '125.00', '155.00', 'H'),
  (7, 'IBU400', 'Ibuprofen 400mg Tab', '3004', 'Strip', '12', '35.00', '22.00', '30.00', 'O'),
  (8, 'DOLO650', 'Dolo 650 (Paracetamol)', '3004', 'Strip', '12', '30.00', '18.00', '25.00', 'O'),
  (9, 'PAN40', 'Pantop DSR Cap', '3004', 'Strip', '18', '210.00', '155.00', '190.00', 'H'),
  (10, 'AZEE500', 'Azee 500 (Azithromycin)', '3004', 'Strip', '12', '220.00', '160.00', '195.00', 'H');

-- Batches (stock)
INSERT OR IGNORE INTO batches (id, item_id, batch_no, expiry_date, quantity, purchase_rate, mrp, sale_rate)
VALUES
  (1, 1, 'PARA-A01', '2027-06-30', 200, '42.00', '60.00', '50.00'),
  (2, 1, 'PARA-A02', '2027-12-31', 150, '42.00', '60.00', '50.00'),
  (3, 2, 'AMOX-B01', '2027-03-31', 80, '68.00', '95.00', '82.00'),
  (4, 3, 'CETI-C01', '2027-09-30', 300, '28.00', '45.00', '38.00'),
  (5, 4, 'PANT-D01', '2027-08-31', 120, '85.00', '120.00', '105.00'),
  (6, 5, 'METF-E01', '2027-11-30', 180, '52.00', '75.00', '65.00'),
  (7, 6, 'AZI-F01', '2027-07-31', 60, '125.00', '180.00', '155.00'),
  (8, 7, 'IBU-G01', '2027-05-31', 250, '22.00', '35.00', '30.00'),
  (9, 8, 'DOLO-H01', '2027-04-30', 500, '18.00', '30.00', '25.00'),
  (10, 9, 'PAN-I01', '2027-10-31', 90, '155.00', '210.00', '190.00'),
  (11, 10, 'AZEE-J01', '2027-08-31', 70, '160.00', '220.00', '195.00'),
  (12, 1, 'PARA-A03', '2026-12-31', 50, '40.00', '60.00', '50.00');
