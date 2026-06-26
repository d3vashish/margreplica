pub mod commands;
pub mod db;
pub mod imports;

use db::{DbState, open_database};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let conn = open_database();
    let db_state = DbState {
        conn: std::sync::Mutex::new(conn),
    };

    tauri::Builder::default()
        .manage(db_state)
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Auth
            commands::auth::authenticate,
            commands::auth::change_password,
            // Manufacturers
            commands::manufacturers::list_manufacturers,
            commands::manufacturers::save_manufacturer,
            commands::manufacturers::delete_manufacturer,
            commands::manufacturers::search_manufacturers,
            // Masters (consolidated)
            commands::masters::list_items,
            commands::masters::get_item,
            commands::masters::create_item,
            commands::masters::update_item,
            commands::masters::delete_item,
            commands::masters::list_parties,
            commands::masters::get_party,
            commands::masters::create_party,
            commands::masters::update_party,
            commands::masters::delete_party,
            commands::masters::list_doctors,
            commands::masters::get_doctor,
            commands::masters::create_doctor,
            commands::masters::update_doctor,
            commands::masters::delete_doctor,
            commands::masters::list_units,
            commands::masters::create_unit,
            commands::masters::update_unit,
            commands::masters::delete_unit,
            commands::masters::list_routes,
            commands::masters::get_route,
            commands::masters::create_route,
            commands::masters::update_route,
            commands::masters::delete_route,
            commands::masters::list_salesmen,
            commands::masters::get_salesman,
            commands::masters::create_salesman,
            commands::masters::update_salesman,
            commands::masters::delete_salesman,
            commands::masters::list_godowns,
            commands::masters::get_godown,
            commands::masters::create_godown,
            commands::masters::update_godown,
            commands::masters::delete_godown,
            commands::masters::list_hsn,
            commands::masters::create_hsn,
            commands::masters::update_hsn,
            commands::masters::delete_hsn,
            commands::masters::list_hsn,
            commands::masters::create_hsn,
            commands::masters::update_hsn,
            commands::masters::delete_hsn,
            commands::masters::get_company_settings,
            commands::masters::update_company_settings,
            commands::masters::get_company,
            commands::masters::save_company,

            commands::masters::list_salt_groups,
            commands::masters::get_salt_group,
            commands::masters::create_salt_group,
            commands::masters::update_salt_group,
            commands::masters::delete_salt_group,
            commands::masters::list_drug_schedules,
            commands::masters::get_drug_schedule,
            commands::masters::create_drug_schedule,
            commands::masters::update_drug_schedule,
            commands::masters::delete_drug_schedule,
            commands::masters::list_employees,
            commands::masters::get_employee,
            commands::masters::create_employee,
            commands::masters::update_employee,
            commands::masters::delete_employee,
            commands::masters::list_tds_rates,
            commands::masters::get_tds_rate,
            commands::masters::create_tds_rate,
            commands::masters::update_tds_rate,
            commands::masters::delete_tds_rate,
            // Ledgers
            commands::ledgers::list_ledgers,
            commands::ledgers::search_ledgers,
            // Stock
            commands::stock::current_stock,
            commands::stock::list_batches,
            commands::stock::stock_ledger,
            commands::stock::batch_lookup,
            commands::stock::stock_summary,
            commands::stock::consume_stock_fifo,
            commands::stock::adjust_stock,
            // Sales
            commands::sales::list_sales,
            commands::sales::get_sale,
            commands::sales::save_sale_invoice,
            commands::sales::cancel_sale,
            // Purchases
            commands::purchase::list_purchases,
            commands::purchase::get_purchase,
            commands::purchase::save_purchase_invoice,
            commands::purchase::cancel_purchase,
            // Returns
            commands::returns::list_sale_returns,
            commands::returns::get_sale_return,
            commands::returns::create_sale_return,
            commands::returns::list_purchase_returns,
            commands::returns::get_purchase_return,
            commands::returns::create_purchase_return,
            // Vouchers
            commands::vouchers::list_vouchers,
            commands::vouchers::get_voucher,
            commands::vouchers::create_voucher,
            commands::vouchers::cancel_voucher,
            // Reports
            commands::reports::stock_report,
            commands::reports::party_ledger,
            commands::reports::day_book,
            commands::reports::outstanding_report,
            commands::reports::item_wise_sales,
            commands::reports::slow_fast_items,
            commands::reports::stock_aging,
            commands::reports::purchase_analysis,
            // GST
            commands::gst::gstr1_data,
            commands::gst::gstr3b_data,
            commands::gst::gst_register,
            commands::gst::gstr2_data,
            // Import
            commands::import_data::preview_import,
            commands::import_data::execute_import,
            // Breakage / Expiry
            commands::breakage::list_breakages,
            commands::breakage::get_breakage,
            commands::breakage::create_breakage,
            commands::breakage::delete_breakage,
            // Manufacturers
            commands::manufacturers::list_manufacturers,
            commands::manufacturers::save_manufacturer,
            commands::manufacturers::delete_manufacturer,
            commands::manufacturers::search_manufacturers,
            // Item Search
            commands::item_search::search_items,
            commands::item_search::get_item_batches,
            // Stock Adjustment
            commands::stock_adjustment::create_stock_adjustment,
            commands::stock_adjustment::list_stock_adjustments,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
