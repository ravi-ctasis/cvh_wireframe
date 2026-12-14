// ============================================================================
// data.js — CVH Centralized Order-to-Delivery Platform
// Full 360° interconnected dataset across all 14 SOW modules +
// Salesguy Commission Engine & 60-Day Maturity Rule (with Early-Pay Rebate)
// ============================================================================

window.CVH_DATA = {
  // Configurable System Date for live 60-day commission maturity testing
  systemDate: "2026-12-14",

  sowModules: [
    { id: "M1", name: "Authentication, RBAC & User Management", screen: "admin-rbac", note: "Login/OTP/Reset, Dynamic Roles, View/Add/Edit/Delete + COO Approve/Reject Matrix, Cost/Margin Visibility, Record-level QC Restriction" },
    { id: "M2", name: "Master Data: Suppliers, Customers, Products & Sales Reps", screen: "master-data", note: "Suppliers (India/Pakistan/China), US Customers, Products (Details & Price History — no stock qty), Salespeople & Commission Rates" },
    { id: "M3", name: "Enquiry & Quotation Management", screen: "enquiries", note: "Email/Direct Enquiries, Design Uploads, Existing vs New Item Check, Versioned Quotations, COO Approval, Customer Decision, Order Conversion" },
    { id: "M4", name: "Supplier Selection, Costing & Margin Engine", screen: "costing", note: "Rule-based Supplier Recommendation, COO Confirmation, Multi-Supplier Quotes, Costing Sheet, Margin Rules" },
    { id: "M5", name: "Customer Order & Purchase Order Management", screen: "orders", note: "FOB / POE / Direct Warehouse Order Types, Auto Supplier PO, 11-Stage Lifecycle, 360° Order Workspace, Amendments" },
    { id: "M6", name: "COO Approval & Workflow Engine", screen: "approvals", note: "Queue by Type/Customer/Supplier/Age, 5 Confirmed Steps, Record Lock, Rejection Edit-Only Return, Approval History" },
    { id: "M7", name: "Production Tracking & QC Management", screen: "production-qc", note: "Production Records, Delay Flags, Production-wise QC Assignment, Checklist & Image Upload, COO QC Approval" },
    { id: "M8", name: "Shipping, Import Tracking & Delivery Management", screen: "shipping", note: "FOB Handover, POE Arrival/Pickup, Direct Warehouse CVH Trucking & POD, Tracking Timeline, ETA Change Alerts" },
    { id: "M9", name: "Port Clearance & Document Management", screen: "clearance", note: "Central S3 Doc Repo, Version History, Checklist per Order Type, Missing Doc Flags, Clearance Status & Charges, Email Share" },
    { id: "M10", name: "Customer Payments, Early-Pay Discounts & Sales Commissions", screen: "payments", note: "Receivables, Partial/Advance Payments, 1% Early-Pay Rebate, 60-Day Salesguy Commission Escrow/Release, Statements & Ageing" },
    { id: "M11", name: "Notifications, Communication & Audit Trail", screen: "comms-audit", note: "In-app/Email Alerts, Email Templates, Communication Log, Immutable Audit Trail, Version History" },
    { id: "M12", name: "Admin Dashboard & Reports", screen: "dashboard", note: "360° Drill-down KPIs, Supplier/Customer/Period Filters, COO Pending View, 7+ SOW Reports (CSV/XLSX & PDF)" },
    { id: "M13", name: "Data Migration from Existing Spreadsheets", screen: "migration", note: "Spreadsheet Column Mapping, Data Cleansing, Master & Open Order/Balance Import, Reconciliation Report & CVH Sign-off" },
    { id: "M14", name: "Testing, Cloud Deployment, Security & Documentation", screen: "system-qa", note: "Next.js/NestJS/MongoDB/AWS S3 Stack, QA Test Matrix (FOB/POE/Direct Warehouse), Security Hardening, Docs & Training" }
  ],

  roles: [
    {
      id: "main_admin",
      name: "Main Admin",
      userLabel: "Aarav Mehta (Main Admin)",
      initials: "AM",
      canSeeCostMargin: true,
      canApproveReject: false,
      recordScope: "All Records (Full System Access)",
      permissions: {
        dashboard: { view: true, add: true, edit: true, delete: true },
        approvals: { view: true, add: false, edit: false, delete: false },
        enquiries: { view: true, add: true, edit: true, delete: true },
        costing: { view: true, add: true, edit: true, delete: true },
        orders: { view: true, add: true, edit: true, delete: true },
        "production-qc": { view: true, add: true, edit: true, delete: true },
        shipping: { view: true, add: true, edit: true, delete: true },
        clearance: { view: true, add: true, edit: true, delete: true },
        payments: { view: true, add: true, edit: true, delete: true },
        commissions: { view: true, add: true, edit: true, delete: false },
        "master-data": { view: true, add: true, edit: true, delete: true },
        "comms-audit": { view: true, add: true, edit: false, delete: false },
        "admin-rbac": { view: true, add: true, edit: true, delete: true },
        migration: { view: true, add: true, edit: true, delete: false },
        "system-qa": { view: true, add: true, edit: true, delete: false }
      }
    },
    {
      id: "coo",
      name: "COO",
      userLabel: "Vikram Patel (COO)",
      initials: "VP",
      canSeeCostMargin: true,
      canApproveReject: true,
      recordScope: "Single Approving Authority (All Records)",
      permissions: {
        dashboard: { view: true, add: false, edit: false, delete: false },
        approvals: { view: true, add: false, edit: true, delete: false },
        enquiries: { view: true, add: false, edit: true, delete: false },
        costing: { view: true, add: false, edit: true, delete: false },
        orders: { view: true, add: false, edit: true, delete: false },
        "production-qc": { view: true, add: false, edit: true, delete: false },
        shipping: { view: true, add: false, edit: false, delete: false },
        clearance: { view: true, add: false, edit: false, delete: false },
        payments: { view: true, add: false, edit: false, delete: false },
        commissions: { view: true, add: false, edit: true, delete: false },
        "master-data": { view: true, add: false, edit: false, delete: false },
        "comms-audit": { view: true, add: false, edit: false, delete: false },
        "admin-rbac": { view: false, add: false, edit: false, delete: false },
        migration: { view: false, add: false, edit: false, delete: false },
        "system-qa": { view: false, add: false, edit: false, delete: false }
      }
    },
    {
      id: "sales",
      name: "Sales",
      userLabel: "Priya Nair (Sales)",
      initials: "PN",
      canSeeCostMargin: false,
      canApproveReject: false,
      recordScope: "Sales, Customers & Commissions (Cost/Margin Hidden)",
      permissions: {
        dashboard: { view: true, add: false, edit: false, delete: false },
        approvals: { view: false, add: false, edit: false, delete: false },
        enquiries: { view: true, add: true, edit: true, delete: false },
        costing: { view: false, add: false, edit: false, delete: false },
        orders: { view: true, add: true, edit: true, delete: false },
        "production-qc": { view: true, add: false, edit: false, delete: false },
        shipping: { view: true, add: false, edit: false, delete: false },
        clearance: { view: true, add: false, edit: false, delete: false },
        payments: { view: true, add: false, edit: false, delete: false },
        commissions: { view: true, add: false, edit: false, delete: false },
        "master-data": { view: true, add: true, edit: true, delete: false },
        "comms-audit": { view: true, add: true, edit: false, delete: false },
        "admin-rbac": { view: false, add: false, edit: false, delete: false },
        migration: { view: false, add: false, edit: false, delete: false },
        "system-qa": { view: false, add: false, edit: false, delete: false }
      }
    },
    {
      id: "sourcing",
      name: "Sourcing",
      userLabel: "Rohan Sharma (Sourcing)",
      initials: "RS",
      canSeeCostMargin: true,
      canApproveReject: false,
      recordScope: "Suppliers, New-Item Costing & Production",
      permissions: {
        dashboard: { view: true, add: false, edit: false, delete: false },
        approvals: { view: false, add: false, edit: false, delete: false },
        enquiries: { view: true, add: false, edit: true, delete: false },
        costing: { view: true, add: true, edit: true, delete: false },
        orders: { view: true, add: false, edit: true, delete: false },
        "production-qc": { view: true, add: true, edit: true, delete: false },
        shipping: { view: false, add: false, edit: false, delete: false },
        clearance: { view: false, add: false, edit: false, delete: false },
        payments: { view: false, add: false, edit: false, delete: false },
        commissions: { view: false, add: false, edit: false, delete: false },
        "master-data": { view: true, add: true, edit: true, delete: false },
        "comms-audit": { view: true, add: true, edit: false, delete: false },
        "admin-rbac": { view: false, add: false, edit: false, delete: false },
        migration: { view: false, add: false, edit: false, delete: false },
        "system-qa": { view: false, add: false, edit: false, delete: false }
      }
    },
    {
      id: "qc_inspector",
      name: "QC Inspector",
      userLabel: "Imran Khan (QC Inspector)",
      initials: "IK",
      canSeeCostMargin: false,
      canApproveReject: false,
      recordScope: "Assigned Productions Only (Record-Level Restricted)",
      permissions: {
        dashboard: { view: true, add: false, edit: false, delete: false },
        approvals: { view: false, add: false, edit: false, delete: false },
        enquiries: { view: false, add: false, edit: false, delete: false },
        costing: { view: false, add: false, edit: false, delete: false },
        orders: { view: false, add: false, edit: false, delete: false },
        "production-qc": { view: true, add: true, edit: true, delete: false },
        shipping: { view: false, add: false, edit: false, delete: false },
        clearance: { view: false, add: false, edit: false, delete: false },
        payments: { view: false, add: false, edit: false, delete: false },
        commissions: { view: false, add: false, edit: false, delete: false },
        "master-data": { view: false, add: false, edit: false, delete: false },
        "comms-audit": { view: true, add: false, edit: false, delete: false },
        "admin-rbac": { view: false, add: false, edit: false, delete: false },
        migration: { view: false, add: false, edit: false, delete: false },
        "system-qa": { view: false, add: false, edit: false, delete: false }
      }
    },
    {
      id: "logistics",
      name: "Logistics / Import Coordinator",
      userLabel: "Sarah Jenkins (Logistics)",
      initials: "SJ",
      canSeeCostMargin: false,
      canApproveReject: false,
      recordScope: "Shipments, Port Clearance & Delivery Docs",
      permissions: {
        dashboard: { view: true, add: false, edit: false, delete: false },
        approvals: { view: false, add: false, edit: false, delete: false },
        enquiries: { view: false, add: false, edit: false, delete: false },
        costing: { view: false, add: false, edit: false, delete: false },
        orders: { view: true, add: false, edit: true, delete: false },
        "production-qc": { view: true, add: false, edit: false, delete: false },
        shipping: { view: true, add: true, edit: true, delete: false },
        clearance: { view: true, add: true, edit: true, delete: false },
        payments: { view: false, add: false, edit: false, delete: false },
        commissions: { view: false, add: false, edit: false, delete: false },
        "master-data": { view: true, add: false, edit: false, delete: false },
        "comms-audit": { view: true, add: true, edit: false, delete: false },
        "admin-rbac": { view: false, add: false, edit: false, delete: false },
        migration: { view: false, add: false, edit: false, delete: false },
        "system-qa": { view: false, add: false, edit: false, delete: false }
      }
    },
    {
      id: "accounts",
      name: "Accounts",
      userLabel: "Neha Desai (Accounts)",
      initials: "ND",
      canSeeCostMargin: true,
      canApproveReject: false,
      recordScope: "Receivables, Early-Pay Discounts & Sales Commissions",
      permissions: {
        dashboard: { view: true, add: false, edit: false, delete: false },
        approvals: { view: false, add: false, edit: false, delete: false },
        enquiries: { view: false, add: false, edit: false, delete: false },
        costing: { view: false, add: false, edit: false, delete: false },
        orders: { view: true, add: false, edit: false, delete: false },
        "production-qc": { view: false, add: false, edit: false, delete: false },
        shipping: { view: false, add: false, edit: false, delete: false },
        clearance: { view: true, add: false, edit: true, delete: false },
        payments: { view: true, add: true, edit: true, delete: false },
        commissions: { view: true, add: true, edit: true, delete: false },
        "master-data": { view: true, add: false, edit: false, delete: false },
        "comms-audit": { view: true, add: false, edit: false, delete: false },
        "admin-rbac": { view: false, add: false, edit: false, delete: false },
        migration: { view: false, add: false, edit: false, delete: false },
        "system-qa": { view: false, add: false, edit: false, delete: false }
      }
    }
  ],

  users: [
    { id: "USR-01", name: "Aarav Mehta", email: "aarav@cvh-platform.com", roleId: "main_admin", status: "Active", lastLogin: "2026-12-14 09:12 IST", ip: "103.42.18.14", otpEnabled: true },
    { id: "USR-02", name: "Vikram Patel", email: "vikram.coo@cvh-platform.com", roleId: "coo", status: "Active", lastLogin: "2026-12-14 10:04 EST", ip: "72.14.198.22", otpEnabled: true },
    { id: "USR-03", name: "Priya Nair", email: "priya.sales@cvh-platform.com", roleId: "sales", status: "Active", lastLogin: "2026-12-14 08:45 EST", ip: "72.14.198.41", otpEnabled: false },
    { id: "USR-04", name: "Rohan Sharma", email: "rohan.sourcing@cvh-platform.com", roleId: "sourcing", status: "Active", lastLogin: "2026-12-14 11:20 IST", ip: "103.42.18.88", otpEnabled: false },
    { id: "USR-05", name: "Imran Khan", email: "imran.qc@cvh-platform.com", roleId: "qc_inspector", status: "Active", lastLogin: "2026-12-14 07:30 PKT", ip: "182.176.44.9", otpEnabled: false },
    { id: "USR-06", name: "Sarah Jenkins", email: "sarah.logistics@cvh-platform.com", roleId: "logistics", status: "Active", lastLogin: "2026-12-13 17:15 EST", ip: "72.14.198.90", otpEnabled: false },
    { id: "USR-07", name: "Neha Desai", email: "neha.accounts@cvh-platform.com", roleId: "accounts", status: "Active", lastLogin: "2026-12-14 09:40 EST", ip: "72.14.198.12", otpEnabled: true },
    { id: "USR-08", name: "Wei Chen", email: "wei.qc@cvh-platform.com", roleId: "qc_inspector", status: "Inactive", lastLogin: "2026-11-28 14:10 CST", ip: "116.24.91.5", otpEnabled: false }
  ],

  loginHistory: [
    { time: "2026-12-14 11:20", user: "Rohan Sharma (Sourcing)", event: "Login Success (Password)", ip: "103.42.18.88", session: "Active (exp 19:20)" },
    { time: "2026-12-14 10:04", user: "Vikram Patel (COO)", event: "Login Success (Password + OTP)", ip: "72.14.198.22", session: "Active (exp 18:04)" },
    { time: "2026-12-14 09:40", user: "Neha Desai (Accounts)", event: "Login Success (Password + OTP)", ip: "72.14.198.12", session: "Active (exp 17:40)" },
    { time: "2026-12-13 21:15", user: "priya.sales", event: "Auth Error: Invalid Password (Attempt 1/5)", ip: "72.14.198.41", session: "Blocked" }
  ],

  // Salespeople / Salesguys (Commission is ALWAYS set Order-Wise, never pre-fixed)
  salesReps: [
    {
      id: "REP-01",
      name: "Daniel Mercer",
      type: "External Sales Broker (US West)",
      email: "d.mercer@mercerhospitality.us",
      phone: "+1 310-555-0881",
      commissionPolicy: "Order-Wise (% or Fixed $ — decided per order; unlocks after 60-day term)",
      status: "Active"
    },
    {
      id: "REP-02",
      name: "Priya Nair",
      type: "Internal Sales Lead (US Midwest & East)",
      email: "priya.sales@cvh-platform.com",
      phone: "+1 312-555-0412",
      commissionPolicy: "Order-Wise (% or Fixed $ — decided per order; unlocks after 60-day term)",
      status: "Active"
    },
    {
      id: "REP-03",
      name: "Carlos Vega",
      type: "Channel Sales Partner (East Coast)",
      email: "cvega@atlanticsourcing.us",
      phone: "+1 201-555-0934",
      commissionPolicy: "Order-Wise (% or Fixed $ — decided per order; unlocks after 60-day term)",
      status: "Active"
    }
  ],

  fxRates: {
    INR: 85.00,
    PKR: 278.00,
    CNY: 7.25,
    USD: 1.00
  },

  suppliers: [
    {
      id: "SUP-IN-01",
      name: "Arvind Home Textiles Pvt. Ltd.",
      country: "India",
      city: "Panipat, Haryana",
      address: "Plot 44, Sector 29 Industrial Area, Panipat",
      contacts: "Rajesh Gupta (+91 98110-44210, rajesh@arvindhome.in)",
      categories: ["Cotton Towels", "Bath Mats", "Kitchen Linens", "Bathrobes"],
      status: "Active",
      usedInTransactions: true,
      orderCount: 14,
      qcPassRate: "96%",
      avgLeadDays: 32,
      docs: ["ISO-9001_Certificate.pdf", "Factory_Profile_2026.pdf"],
      qcHistory: "13 Passed / 1 Minor Rework (Final QC)"
    },
    {
      id: "SUP-PK-01",
      name: "Faisalabad Loom Works",
      country: "Pakistan",
      city: "Faisalabad, Punjab",
      address: "KM 8, Sargodha Road, Faisalabad",
      contacts: "Tariq Mahmood (+92 300-8661204, tariq@floomworks.pk)",
      categories: ["Bed Sheets", "Duvet Covers", "Hospitality Linen"],
      status: "Active",
      usedInTransactions: true,
      orderCount: 11,
      qcPassRate: "91%",
      avgLeadDays: 38,
      docs: ["OEKO-TEX_Std100.pdf", "Export_License_PK.pdf"],
      qcHistory: "10 Passed / 1 Failed In-Line (Resolved)"
    },
    {
      id: "SUP-CN-01",
      name: "Ningbo Precision Packaging & Hardware Co.",
      country: "China",
      city: "Ningbo, Zhejiang",
      address: "No. 188 Binhai Road, Beilun District, Ningbo",
      contacts: "Lin Wei (+86 138-5740-9912, linwei@nbprecision.cn)",
      categories: ["Retail Packaging", "Metal Hangers", "Storage Bins"],
      status: "Active",
      usedInTransactions: true,
      orderCount: 19,
      qcPassRate: "98%",
      avgLeadDays: 26,
      docs: ["BSCI_Audit_2026.pdf", "Factory_Catalog.pdf"],
      qcHistory: "18 Passed / 1 Pending"
    },
    {
      id: "SUP-IN-02",
      name: "Tirupur Knitwear Exports",
      country: "India",
      city: "Tirupur, Tamil Nadu",
      address: "Avinashi Road, Tirupur",
      contacts: "Karthik S (+91 98422-11092, karthik@tirupurknit.in)",
      categories: ["Cotton Throws", "Knit Blankets"],
      status: "Inactive",
      usedInTransactions: true,
      orderCount: 3,
      qcPassRate: "78%",
      avgLeadDays: 45,
      docs: ["Tax_Reg_IN.pdf"],
      qcHistory: "Deactivated due to repeated lead-time delays (linked to historical POs)"
    }
  ],

  customers: [
    {
      id: "CUS-US-01",
      company: "Harborview Hospitality Supply LLC",
      contacts: "Marcus Vance (mvance@harborviewsupply.com, +1 310-555-0148)",
      address: "2400 E Carson St, Long Beach, CA 90810, USA",
      destinationType: "Warehouse (Direct Warehouse) / Port of LA (POE)",
      paymentTerms: "Net 60 Days (Custom Early-Pay: 1% if paid within 15 days)",
      defaultTermDays: 60,
      defaultEarlyPayType: "percent",
      defaultEarlyPayValue: 1.0,
      assignedRepId: "REP-01"
    },
    {
      id: "CUS-US-02",
      company: "Midwest Retail Group Inc.",
      contacts: "Elena Rostova (erostova@midwestretail.us, +1 312-555-0192)",
      address: "880 W Fulton Market, Chicago, IL 60607, USA",
      destinationType: "Port of Savannah (POE) / Origin Port (FOB)",
      paymentTerms: "Net 60 Days (Custom Early-Pay: 1.5% if paid within 10 days)",
      defaultTermDays: 60,
      defaultEarlyPayType: "percent",
      defaultEarlyPayValue: 1.5,
      assignedRepId: "REP-02"
    },
    {
      id: "CUS-US-03",
      company: "Atlantic Home & Living Corp.",
      contacts: "David Brooks (dbrooks@atlantichome.com, +1 201-555-0174)",
      address: "410 Port Newark Blvd, Newark, NJ 07114, USA",
      destinationType: "Warehouse (Newark, NJ) / Origin FOB",
      paymentTerms: "Net 60 Days (Custom Early-Pay: $500 Fixed if paid within 15 days)",
      defaultTermDays: 60,
      defaultEarlyPayType: "fixed",
      defaultEarlyPayValue: 500,
      assignedRepId: "REP-03"
    }
  ],

  products: [
    {
      id: "PRD-1001",
      code: "CVH-TWL-600G",
      name: "600 GSM Egyptian Cotton Bath Towel (White)",
      description: "70x140 cm double-stitched hotel grade bath towel, combed ring-spun cotton.",
      specs: "Weight: 600 GSM | Size: 27x54 in | Pack: 24 pcs/carton",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      status: "Active",
      usedInTransactions: true,
      files: ["CVH-TWL-600G_TechPack.pdf", "Towel_Hem_Spec.png"],
      priceHistory: [
        { date: "2026-11-10", mfgPrice: "$3.40 (INR 289)", cvhCost: "$4.65", sellingPrice: "$6.20" },
        { date: "2026-06-01", mfgPrice: "$3.25 (INR 275)", cvhCost: "$4.45", sellingPrice: "$5.95" }
      ]
    },
    {
      id: "PRD-1002",
      code: "CVH-SHT-300TC",
      name: "300 TC Percale Queen Sheet Set (4-Piece)",
      description: "100% cotton percale weave queen fitted, flat, and 2 pillowcases.",
      specs: "Thread Count: 300 | Pocket Depth: 16 in | Color: Ivory/White",
      supplierId: "SUP-PK-01",
      supplierName: "Faisalabad Loom Works",
      status: "Active",
      usedInTransactions: true,
      files: ["300TC_Queen_Spec.pdf", "Stitching_Pattern.jpg"],
      priceHistory: [
        { date: "2026-10-15", mfgPrice: "$11.80 (PKR 3,280)", cvhCost: "$15.10", sellingPrice: "$19.50" }
      ]
    },
    {
      id: "PRD-1003",
      code: "CVH-BIN-FOLD",
      name: "Collapsible Linen Storage Bin w/ Steel Frame",
      description: "Non-woven breathable storage bin with galvanized internal steel frame and clear window.",
      specs: "Dimensions: 40x30x25 cm | Load: 12 kg | Flat-pack",
      supplierId: "SUP-CN-01",
      supplierName: "Ningbo Precision Packaging & Hardware Co.",
      status: "Active",
      usedInTransactions: true,
      files: ["BIN-FOLD_CAD_v2.dwg", "Color_Swatch.png"],
      priceHistory: [
        { date: "2026-11-22", mfgPrice: "$2.90 (CNY 21.0)", cvhCost: "$4.15", sellingPrice: "$5.60" }
      ]
    }
  ],

  enquiries: [
    {
      id: "ENQ-2026-089",
      date: "2026-11-16",
      channel: "Email",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      salesRepId: "REP-01",
      salesRepName: "Daniel Mercer",
      itemSummary: "600 GSM Egyptian Cotton Bath Towel (White) — 5,000 pcs",
      isNewItem: false,
      matchedProductId: "PRD-1001",
      qty: 5000,
      requiredDate: "2027-01-15",
      orderType: "Direct Warehouse",
      attachment: "FW_Harborview_Q1_Towel_Req.eml",
      designFile: "Harborview_Label_Placement.png",
      status: "Converted to Order (ORD-2026-051)"
    },
    {
      id: "ENQ-2026-090",
      date: "2026-12-12",
      channel: "Direct Communication",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      salesRepId: "REP-02",
      salesRepName: "Priya Nair",
      itemSummary: "Custom Bamboo Waffle Bathrobe (S/M/L/XL) — 2,400 pcs",
      isNewItem: true,
      matchedProductId: null,
      qty: 2400,
      requiredDate: "2027-03-01",
      orderType: "POE",
      attachment: "Call_Notes_Elena_Dec12.pdf",
      designFile: "Midwest_Bamboo_Robe_Sketch.pdf",
      status: "Routed to Supplier Selection & Costing (Module 4)"
    },
    {
      id: "ENQ-2026-091",
      date: "2026-12-13",
      channel: "Email",
      customerId: "CUS-US-03",
      customerName: "Atlantic Home & Living Corp.",
      salesRepId: "REP-03",
      salesRepName: "Carlos Vega",
      itemSummary: "Collapsible Linen Storage Bin — 8,000 pcs",
      isNewItem: false,
      matchedProductId: "PRD-1003",
      qty: 8000,
      requiredDate: "2027-02-28",
      orderType: "FOB",
      attachment: "Atlantic_PO_Inquiry_Dec13.eml",
      designFile: "Hangtag_Artwork_v1.pdf",
      status: "Pending Quotation Prep"
    }
  ],

  quotations: [
    {
      id: "QTN-2026-0141",
      enquiryId: "ENQ-2026-089",
      version: "v2",
      versions: ["v1 (2026-11-17): Initial draft", "v2 (2026-11-18): Net 60 + 1% Early Pay terms added"],
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      salesRepId: "REP-01",
      salesRepName: "Daniel Mercer",
      productId: "PRD-1001",
      item: "600 GSM Egyptian Cotton Bath Towel (White)",
      qty: 5000,
      orderType: "Direct Warehouse",
      mfgUnitPrice: 3.40,
      cvhUnitCost: 4.65,
      marginPct: 25.0,
      sellingUnitPrice: 6.20,
      totalSelling: 31000,
      validity: "2026-12-31",
      terms: "Net 60 Days (1% Early-Pay Discount within 15 days)",
      cooStatus: "Approved",
      locked: false,
      sentToCustomer: true,
      customerDecision: "Approved",
      customerReason: "Approved via email; Customer PO HH-PO-8841 attached.",
      convertedOrderId: "ORD-2026-051"
    },
    {
      id: "QTN-2026-0142",
      enquiryId: "ENQ-2026-090",
      version: "v1",
      versions: ["v1 (2026-12-14): Costing updated from Arvind quote"],
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      salesRepId: "REP-02",
      salesRepName: "Priya Nair",
      productId: null,
      item: "Custom Bamboo Waffle Bathrobe (New Item)",
      qty: 2400,
      orderType: "POE",
      mfgUnitPrice: 8.90,
      cvhUnitCost: 11.40,
      marginPct: 24.5,
      sellingUnitPrice: 15.10,
      totalSelling: 36240,
      validity: "2027-01-10",
      terms: "Net 60 Days (1.5% Early-Pay Discount within 10 days)",
      cooStatus: "Pending COO Approval",
      locked: true,
      sentToCustomer: false,
      customerDecision: "Awaiting COO Approval",
      customerReason: "",
      convertedOrderId: null
    },
    {
      id: "QTN-2026-0140",
      enquiryId: "ENQ-2026-086",
      version: "v1",
      versions: ["v1 (2026-12-09): Submitted to COO"],
      customerId: "CUS-US-03",
      customerName: "Atlantic Home & Living Corp.",
      salesRepId: "REP-03",
      salesRepName: "Carlos Vega",
      productId: "PRD-1002",
      item: "300 TC Percale Queen Sheet Set (4-Piece)",
      qty: 1500,
      orderType: "POE",
      mfgUnitPrice: 11.80,
      cvhUnitCost: 15.10,
      marginPct: 22.5,
      sellingUnitPrice: 19.50,
      totalSelling: 29250,
      validity: "2026-12-28",
      terms: "Net 60 Days (1% Early-Pay Discount within 15 days)",
      cooStatus: "Edit Required",
      locked: false,
      cooRemarks: "Freight estimate outdated for Q1 Peak Season; revise CVH clearance & freight lines.",
      sentToCustomer: false,
      customerDecision: "On Hold (COO Edit Required)",
      customerReason: "",
      convertedOrderId: null
    }
  ],

  newItemSourcing: [
    {
      id: "SRC-2026-018",
      enquiryId: "ENQ-2026-090",
      itemName: "Custom Bamboo Waffle Bathrobe (S/M/L/XL)",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      qty: 2400,
      orderType: "POE",
      sentToAllSuppliers: true,
      recommendedSuppliers: [
        { supplierId: "SUP-IN-01", name: "Arvind Home Textiles Pvt. Ltd.", country: "India", score: "94/100", qcRate: "96%", estPrice: "INR 756 ($8.89)", leadDays: 34, recommended: true },
        { supplierId: "SUP-PK-01", name: "Faisalabad Loom Works", country: "Pakistan", score: "88/100", qcRate: "91%", estPrice: "PKR 2,377 ($8.55)", leadDays: 42, recommended: false },
        { supplierId: "SUP-CN-01", name: "Ningbo Precision Packaging & Hardware Co.", country: "China", score: "81/100", qcRate: "98%", estPrice: "CNY 69.5 ($9.59)", leadDays: 28, recommended: false }
      ],
      selectedSupplierId: "SUP-IN-01",
      cooSupplierStatus: "Confirmed by COO",
      manufacturerQuotes: [
        { supplierId: "SUP-IN-01", supplier: "Arvind Home Textiles Pvt. Ltd. (India)", currency: "INR", fxRate: 85.00, localPrice: 756, priceLocal: "INR 756 / pc", priceUsd: 8.89, leadDays: 34, terms: "30% Adv / 70% BL", validity: "2027-01-15", file: "Arvind_Quote_Robe.pdf", status: "Quote Received" },
        { supplierId: "SUP-PK-01", supplier: "Faisalabad Loom Works (Pakistan)", currency: "PKR", fxRate: 278.00, localPrice: 2377, priceLocal: "PKR 2,377 / pc", priceUsd: 8.55, leadDays: 42, terms: "LC at Sight", validity: "2027-01-10", file: "FLW_Quote_Robe.pdf", status: "Quote Received" },
        { supplierId: "SUP-CN-01", supplier: "Ningbo Precision Packaging & Hardware Co. (China)", currency: "CNY", fxRate: 7.25, localPrice: 69.5, priceLocal: "CNY 69.50 / pc", priceUsd: 9.59, leadDays: 28, terms: "30% Adv / 70% Ship", validity: "2027-01-20", file: "Ningbo_Quote_Robe.pdf", status: "Quote Received" }
      ],
      costingSheet: {
        localCurrency: "INR",
        exchangeRate: 85.00,
        localMfgPrice: 756,
        mfgPriceUsd: 8.89,
        oceanFreightUsd: 1.15,
        customsDutyUsd: 0.95,
        portClearanceUsd: 0.40,
        usTruckingUsd: 0.00,
        totalCvhCostUsd: 11.39,
        defaultMarginPct: 22.0,
        appliedMarginPct: 24.5,
        sellingPriceUsd: 15.09
      }
    }
  ],

  // Orders with full 360° links + Salesguy Commission + 60-day maturity + Early-Pay Discount
  orders: [
    {
      id: "ORD-2026-051",
      orderDate: "2026-11-18",
      customerPoNo: "HH-PO-8841",
      supplierPoNo: "CVH-SPO-2026-051",
      quotationId: "QTN-2026-0141",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      country: "India",
      productId: "PRD-1001",
      item: "600 GSM Egyptian Cotton Bath Towel (White)",
      qty: 5000,
      orderType: "Direct Warehouse",
      shippingDest: "2400 E Carson St, Long Beach, CA 90810 (CVH Trucking Delivery)",
      status: "In Transit",
      locked: false,
      totalSelling: 31000,
      totalCvhCost: 23250,
      // Payment & Early-Pay Discount (Customer paid early on Nov 28 taking 1% discount = $310; Net $30,690 received!)
      paymentTermsDays: 60,
      dueDate: "2027-01-17",
      earlyPayDiscountType: "percent",
      earlyPayDiscountValue: 1.0,
      earlyPayCutoffDate: "2026-12-03",
      paidEarly: true,
      earlyPayDiscountTaken: 310,
      paymentStatus: "Paid",
      paidAmount: 30690,
      pendingAmount: 0,
      dueAmount: 0,
      // Salesperson Commission (STILL HELD until 60-day term matures on 2027-01-17!)
      salesRepId: "REP-01",
      salesRepName: "Daniel Mercer",
      commissionType: "percent",
      commissionPct: 3.5,
      commissionAmount: 1085,
      commissionUnlockDate: "2027-01-17",
      commissionStatus: "Held (Early Paid — Unlocks after 60 Days)",
      commissionPaidDate: null,
      amendments: [
        { version: "v1.0", date: "2026-11-18", summary: "Initial order created from QTN-2026-0141", approvedBy: "Vikram Patel (COO)" }
      ]
    },
    {
      id: "ORD-2026-049",
      orderDate: "2026-11-10",
      customerPoNo: "MRG-PO-3310",
      supplierPoNo: "CVH-SPO-2026-049",
      quotationId: "QTN-2026-0136",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      supplierId: "SUP-PK-01",
      supplierName: "Faisalabad Loom Works",
      country: "Pakistan",
      productId: "PRD-1002",
      item: "300 TC Percale Queen Sheet Set (4-Piece)",
      qty: 2000,
      orderType: "POE",
      shippingDest: "Port of Savannah, GA (Customer Own Trucking Pickup)",
      status: "Under QC",
      locked: false,
      totalSelling: 39000,
      totalCvhCost: 30200,
      paymentTermsDays: 60,
      dueDate: "2027-01-09",
      earlyPayDiscountType: "percent",
      earlyPayDiscountValue: 1.5,
      earlyPayCutoffDate: "2026-11-20",
      paidEarly: false,
      earlyPayDiscountTaken: 0,
      paymentStatus: "Partially Paid",
      paidAmount: 11700,
      pendingAmount: 27300,
      dueAmount: 0,
      salesRepId: "REP-02",
      salesRepName: "Priya Nair",
      commissionType: "percent",
      commissionPct: 2.5,
      commissionAmount: 975,
      commissionUnlockDate: "2027-01-09",
      commissionStatus: "Pending Customer Payment",
      commissionPaidDate: null,
      amendments: [
        { version: "v1.1", date: "2026-12-04", summary: "Carton barcode spec updated; re-approved by COO", approvedBy: "Vikram Patel (COO)" }
      ]
    },
    {
      id: "ORD-2026-047",
      orderDate: "2026-10-01",
      customerPoNo: "AHL-PO-1904",
      supplierPoNo: "CVH-SPO-2026-047",
      quotationId: "QTN-2026-0131",
      customerId: "CUS-US-03",
      customerName: "Atlantic Home & Living Corp.",
      supplierId: "SUP-CN-01",
      supplierName: "Ningbo Precision Packaging & Hardware Co.",
      country: "China",
      productId: "PRD-1003",
      item: "Collapsible Linen Storage Bin w/ Steel Frame",
      qty: 6000,
      orderType: "FOB",
      shippingDest: "Ningbo Origin Port, China (Customer Collects via Own Trucking)",
      status: "Delivered",
      locked: false,
      totalSelling: 33600,
      totalCvhCost: 24900,
      paymentTermsDays: 60,
      dueDate: "2026-11-30",
      earlyPayDiscountType: "fixed",
      earlyPayDiscountValue: 500,
      earlyPayCutoffDate: "2026-10-16",
      paidEarly: false,
      earlyPayDiscountTaken: 0,
      paymentStatus: "Unpaid",
      paidAmount: 0,
      pendingAmount: 0,
      dueAmount: 33600,
      salesRepId: "REP-03",
      salesRepName: "Carlos Vega",
      commissionType: "fixed",
      commissionPct: 0,
      commissionAmount: 1200,
      commissionUnlockDate: "2026-11-30",
      commissionStatus: "Blocked (Customer Overdue)",
      commissionPaidDate: null,
      amendments: []
    },
    {
      id: "ORD-2026-042",
      orderDate: "2026-09-25",
      customerPoNo: "HH-PO-8702",
      supplierPoNo: "CVH-SPO-2026-042",
      quotationId: "QTN-2026-0118",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      country: "India",
      productId: "PRD-1001",
      item: "600 GSM Egyptian Cotton Bath Towel (White)",
      qty: 6800,
      orderType: "Direct Warehouse",
      shippingDest: "2400 E Carson St, Long Beach, CA 90810",
      status: "Closed",
      locked: false,
      totalSelling: 42000,
      totalCvhCost: 31600,
      paymentTermsDays: 60,
      dueDate: "2026-11-24",
      earlyPayDiscountType: "percent",
      earlyPayDiscountValue: 1.0,
      earlyPayCutoffDate: "2026-10-10",
      paidEarly: true,
      earlyPayDiscountTaken: 420,
      paymentStatus: "Paid",
      paidAmount: 41580,
      pendingAmount: 0,
      dueAmount: 0,
      salesRepId: "REP-01",
      salesRepName: "Daniel Mercer",
      commissionType: "percent",
      commissionPct: 3.5,
      commissionAmount: 1470,
      commissionUnlockDate: "2026-11-24",
      commissionStatus: "Eligible for Payout (60 Days Matured)",
      commissionPaidDate: null,
      amendments: []
    },
    {
      id: "ORD-2026-052",
      orderDate: "2026-12-13",
      customerPoNo: "MRG-PO-3329",
      supplierPoNo: "CVH-SPO-2026-052",
      quotationId: "QTN-2026-0139",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      country: "India",
      productId: "PRD-1001",
      item: "600 GSM Egyptian Cotton Bath Towel (White)",
      qty: 4000,
      orderType: "POE",
      shippingDest: "Port of Savannah, GA (Customer Own Trucking Pickup)",
      status: "Pending COO Approval",
      locked: true,
      totalSelling: 24800,
      totalCvhCost: 18600,
      paymentTermsDays: 60,
      dueDate: "2027-02-11",
      earlyPayDiscountType: "fixed",
      earlyPayDiscountValue: 600,
      earlyPayCutoffDate: "2026-12-23",
      paidEarly: false,
      earlyPayDiscountTaken: 0,
      paymentStatus: "Unpaid",
      paidAmount: 0,
      pendingAmount: 24800,
      dueAmount: 0,
      salesRepId: "REP-02",
      salesRepName: "Priya Nair",
      commissionType: "percent",
      commissionPct: 2.5,
      commissionAmount: 620,
      commissionUnlockDate: "2027-02-11",
      commissionStatus: "Pending Customer Payment",
      commissionPaidDate: null,
      amendments: []
    }
  ],

  approvalQueue: [
    {
      id: "APR-901",
      stepType: "Quotation Updated w/ Costing & Margin",
      recordId: "QTN-2026-0142",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      submittedBy: "Rohan Sharma (Sourcing)",
      submittedAt: "2026-12-14 09:30",
      ageHours: 5,
      summary: "New item Custom Bamboo Waffle Bathrobe (2,400 pcs, POE) — Mfg $8.90, CVH Cost $11.40, Margin 24.5%, Selling $15.10. Rep: Priya Nair (2.5% comm, Net 60 + 1.5% early pay).",
      attachments: ["Arvind_Quote_Robe.pdf", "Costing_Sheet_QTN-0142.xlsx"],
      status: "Pending Approval",
      locked: true
    },
    {
      id: "APR-902",
      stepType: "Supplier PO Release to Production",
      recordId: "CVH-SPO-2026-052",
      orderId: "ORD-2026-052",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      submittedBy: "Priya Nair (Sales)",
      submittedAt: "2026-12-14 08:15",
      ageHours: 6,
      summary: "Release Supplier PO CVH-SPO-2026-052 for 4,000 towels (POE Savannah) after Customer PO MRG-PO-3329 verification.",
      attachments: ["MRG-PO-3329.pdf", "CVH-SPO-2026-052_Draft.pdf"],
      status: "Pending Approval",
      locked: true
    },
    {
      id: "APR-903",
      stepType: "QC Inspection Report",
      recordId: "QC-2026-034",
      orderId: "ORD-2026-049",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      supplierId: "SUP-PK-01",
      supplierName: "Faisalabad Loom Works",
      submittedBy: "Imran Khan (QC Inspector)",
      submittedAt: "2026-12-13 18:40",
      ageHours: 20,
      summary: "Final QC Inspection for ORD-2026-049 (2,000 Queen Sheet Sets) at Faisalabad — Checklist 4/4 Passed, 4 images attached.",
      attachments: ["QC-2026-034_Checklist.pdf", "Sheet_Weave_Macro.jpg", "Carton_Barcode_Label.jpg"],
      status: "Pending Approval",
      locked: true
    },
    {
      id: "APR-904",
      stepType: "Final Supplier Selection (New Item)",
      recordId: "SRC-2026-019",
      customerId: "CUS-US-03",
      customerName: "Atlantic Home & Living Corp.",
      supplierId: "SUP-CN-01",
      supplierName: "Ningbo Precision Packaging & Hardware Co.",
      submittedBy: "Rohan Sharma (Sourcing)",
      submittedAt: "2026-12-12 16:00",
      ageHours: 46,
      summary: "Confirm Ningbo Precision (China, Score 95/100, 24d lead) for new Modular Pantry Organizer Tray (5,000 pcs).",
      attachments: ["Supplier_Recommendation_Matrix.pdf"],
      status: "Pending Approval",
      locked: true
    }
  ],

  approvalHistory: [
    { time: "2026-11-18 14:10", recordId: "QTN-2026-0141", step: "Quotation Pre-Send", submittedBy: "Priya Nair", decidedBy: "Vikram Patel (COO)", decision: "Approved", remarks: "Margin at 25% approved with Net 60 + 1% Early Pay terms." },
    { time: "2026-12-10 11:05", recordId: "QTN-2026-0140", step: "Quotation Pre-Send", submittedBy: "Priya Nair", decidedBy: "Vikram Patel (COO)", decision: "Rejected (Edit Required)", remarks: "Freight estimate is outdated for Q1 Peak Season; revise CVH clearance & freight lines." },
    { time: "2026-12-08 16:45", recordId: "SRC-2026-018", step: "Final Supplier Selection", submittedBy: "Rohan Sharma", decidedBy: "Vikram Patel (COO)", decision: "Approved", remarks: "Confirmed Arvind Home Textiles due to 96% QC track record." }
  ],

  productions: [
    {
      id: "PROD-2026-049",
      orderId: "ORD-2026-049",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      supplierId: "SUP-PK-01",
      supplierName: "Faisalabad Loom Works",
      location: "Faisalabad, Pakistan",
      expectedCompletion: "2026-12-15",
      status: "Final QC Submitted",
      delayFlag: false,
      assignedInspectorId: "USR-05",
      assignedInspector: "Imran Khan",
      inspectionStage: "Final Inspection",
      qcResult: "Pass",
      cooQcStatus: "Pending COO Approval",
      checklist: [
        { param: "Fabric Thread Count & GSM Tolerance (+/- 3%)", status: "Pass", note: "Measured 302 TC avg" },
        { param: "Stitching & Seam Strength (12 SPI)", status: "Pass", note: "Zero loose threads in 80-pc AQL sample" },
        { param: "Dimensions & Shrinkage Check", status: "Pass", note: "Within +/- 1.5% spec" },
        { param: "Carton Marking, Barcode & Moisture Check", status: "Pass", note: "Moisture 7.2% (<10% limit)" }
      ],
      images: ["Sheet_Weave_Macro.jpg", "AQL_Sample_Table.jpg", "Carton_Barcode_Label.jpg", "Moisture_Meter_Reading.jpg"]
    },
    {
      id: "PROD-2026-051",
      orderId: "ORD-2026-051",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      location: "Panipat, India",
      expectedCompletion: "2026-11-23",
      status: "Completed & Shipped",
      delayFlag: false,
      assignedInspectorId: "USR-05",
      assignedInspector: "Imran Khan",
      inspectionStage: "Final Inspection",
      qcResult: "Pass",
      cooQcStatus: "Approved",
      checklist: [
        { param: "600 GSM Weight Verification", status: "Pass", note: "604 GSM avg" },
        { param: "Hem Double-Stitch & Label Placement", status: "Pass", note: "Approved by COO" }
      ],
      images: ["Panipat_Towel_Lot.jpg", "Carton_Load_Mundra.jpg"]
    },
    {
      id: "PROD-2026-050",
      orderId: "ORD-2026-047",
      customerId: "CUS-US-03",
      customerName: "Atlantic Home & Living Corp.",
      supplierId: "SUP-CN-01",
      supplierName: "Ningbo Precision Packaging & Hardware Co.",
      location: "Ningbo, China",
      expectedCompletion: "2026-11-10",
      status: "Completed (FOB Delivered)",
      delayFlag: false,
      assignedInspectorId: "USR-08",
      assignedInspector: "Wei Chen",
      inspectionStage: "Final Inspection",
      qcResult: "Pass",
      cooQcStatus: "Approved",
      checklist: [{ param: "Frame Load Test (12kg)", status: "Pass", note: "Passed 24h static test" }],
      images: ["Ningbo_Frame_Test.jpg"]
    },
    {
      id: "PROD-2026-042",
      orderId: "ORD-2026-042",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      supplierId: "SUP-IN-01",
      supplierName: "Arvind Home Textiles Pvt. Ltd.",
      location: "Panipat, India",
      expectedCompletion: "2026-10-18",
      status: "Completed & Delivered",
      delayFlag: false,
      assignedInspectorId: "USR-05",
      assignedInspector: "Imran Khan",
      inspectionStage: "Final Inspection",
      qcResult: "Pass",
      cooQcStatus: "Approved",
      checklist: [{ param: "600 GSM Cotton Weight & Color Fastness", status: "Pass", note: "All AQL checks passed" }],
      images: ["ORD042_Final_QC_1.jpg", "ORD042_Carton_Seal_2.jpg"]
    }
  ],

  shipments: [
    {
      id: "SHP-2026-031",
      orderId: "ORD-2026-051",
      orderType: "Direct Warehouse",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      carrier: "Maersk Line (Vessel: Maersk Emerald V.648E)",
      shipmentRef: "MAEU992841002 / CNTR: MSKU4819204",
      originPort: "Mundra Port, India",
      destinationPort: "Port of Los Angeles, US",
      orderPlacedDate: "2026-11-18",
      expectedArrivalUs: "2026-12-22",
      previousEta: "2026-12-19",
      etaChangedAlert: true,
      currentLocation: "Pacific Transit — 480 NM SW of Los Angeles",
      status: "In Transit",
      truckingInfo: {
        provider: "CVH Dedicated Drayage & Trucking LLC",
        pickupDate: "Scheduled 2026-12-24",
        deliveryDate: "Scheduled 2026-12-26",
        podStatus: "Pending Delivery (POD upload on drop-off)"
      },
      timeline: [
        { date: "2026-12-13", location: "Pacific Ocean (480 NM SW of LA)", note: "3rd-party feed: Vessel ETA shifted +3 days due to Long Beach berth congestion." },
        { date: "2026-12-03", location: "Singapore Transshipment Hub", note: "Container loaded onto mother vessel Maersk Emerald." },
        { date: "2026-11-24", location: "Mundra Port, India", note: "Gate-in & customs export cleared; vessel departed." }
      ]
    },
    {
      id: "SHP-2026-028",
      orderId: "ORD-2026-049",
      orderType: "POE",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      carrier: "MSC (Vessel: MSC Valeria)",
      shipmentRef: "MEDUPK771029 / CNTR: MSCU9012841",
      originPort: "Port Qasim, Pakistan",
      destinationPort: "Port of Savannah, US",
      orderPlacedDate: "2026-11-10",
      expectedArrivalUs: "2027-01-04",
      previousEta: "2027-01-04",
      etaChangedAlert: false,
      currentLocation: "Awaiting COO QC Release at Port Qasim",
      status: "Pre-Shipment (QC Gate)",
      truckingInfo: {
        provider: "Customer Own Trucking (Midwest Freight)",
        pickupDate: "Upon US Arrival Notification",
        deliveryDate: "Customer Self-Collection",
        podStatus: "Pending Shipment"
      },
      timeline: [
        { date: "2026-12-13", location: "Faisalabad / Port Qasim", note: "Container stuffed; awaiting COO approval of Final QC report QC-2026-034." }
      ]
    },
    {
      id: "SHP-2026-025",
      orderId: "ORD-2026-047",
      orderType: "FOB",
      customerId: "CUS-US-03",
      customerName: "Atlantic Home & Living Corp.",
      carrier: "Customer Nominated Forwarder (Kuehne+Nagel)",
      shipmentRef: "FOB-NB-2026-047",
      originPort: "Ningbo Port, China",
      destinationPort: "Origin Handover (FOB Ningbo)",
      orderPlacedDate: "2026-10-01",
      expectedArrivalUs: "N/A (Customer Collects at Origin)",
      previousEta: "N/A",
      etaChangedAlert: false,
      currentLocation: "Handed Over at Ningbo Port",
      status: "Delivered (FOB Handover Complete)",
      truckingInfo: {
        provider: "Customer Own Trucking / Forwarder at Ningbo",
        pickupDate: "2026-11-12",
        deliveryDate: "2026-11-12 (Handover Receipt Signed)",
        podStatus: "FOB_Handover_Receipt_047.pdf"
      },
      timeline: [
        { date: "2026-11-12", location: "Ningbo Port CFS", note: "Manufacturer delivered goods to origin port; customer trucking collected & signed." }
      ]
    },
    {
      id: "SHP-2026-042",
      orderId: "ORD-2026-042",
      orderType: "Direct Warehouse",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      carrier: "Hapag-Lloyd (Vessel: Berlin Express)",
      shipmentRef: "HLCU8812094 / CNTR: HLXU2094112",
      originPort: "Mundra Port, India",
      destinationPort: "Port of Los Angeles, US",
      orderPlacedDate: "2026-09-25",
      expectedArrivalUs: "2026-11-10",
      previousEta: "2026-11-10",
      etaChangedAlert: false,
      currentLocation: "Delivered to Customer Warehouse (Long Beach, CA)",
      status: "Delivered",
      truckingInfo: {
        provider: "CVH Dedicated Drayage & Trucking LLC",
        pickupDate: "2026-11-11",
        deliveryDate: "2026-11-12",
        podStatus: "POD_Signed_ORD-2026-042.pdf"
      },
      timeline: [
        { date: "2026-11-12", location: "Long Beach Warehouse, CA", note: "CVH trucking delivered 6,800 pcs; POD signed." },
        { date: "2026-11-10", location: "Port of Los Angeles, US", note: "Arrived & customs cleared." }
      ]
    }
  ],

  clearanceRecords: [
    {
      orderId: "ORD-2026-051",
      shipmentId: "SHP-2026-031",
      orderType: "Direct Warehouse",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      clearanceStatus: "ISF Filed — Awaiting Arrival Notice",
      clearanceCharges: "$1,420.00",
      requiredDocs: [
        { type: "Bill of Lading", status: "Shared", version: "v2", file: "MAEU992841002_BL_v2.pdf", superseded: "v1 (Draft BL)" },
        { type: "Packing List", status: "Received", version: "v1", file: "PL_ORD-051.pdf", superseded: null },
        { type: "Commercial Invoice", status: "Shared", version: "v1", file: "CI_ORD-051.pdf", superseded: null },
        { type: "Booking Note", status: "Received", version: "v1", file: "Maersk_BN_051.pdf", superseded: null },
        { type: "Seaway Bill", status: "Received", version: "v1", file: "SWB_051.pdf", superseded: null },
        { type: "Entry Sheet", status: "Pending", version: "-", file: null, superseded: null },
        { type: "Arrival Note", status: "Pending", version: "-", file: null, superseded: null },
        { type: "Delivery Note (POD)", status: "Pending", version: "-", file: null, superseded: null }
      ]
    },
    {
      orderId: "ORD-2026-049",
      shipmentId: "SHP-2026-028",
      orderType: "POE",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      clearanceStatus: "Pre-Clearance Docs Preparing",
      clearanceCharges: "$1,180.00",
      requiredDocs: [
        { type: "Bill of Lading", status: "Received", version: "v1", file: "MEDUPK771029_Draft_BL.pdf", superseded: null },
        { type: "Packing List", status: "Received", version: "v1", file: "PL_ORD-049.pdf", superseded: null },
        { type: "Commercial Invoice", status: "Received", version: "v1", file: "CI_ORD-049.pdf", superseded: null },
        { type: "Entry Sheet", status: "Pending", version: "-", file: null, superseded: null },
        { type: "Arrival Note", status: "Pending", version: "-", file: null, superseded: null }
      ]
    },
    {
      orderId: "ORD-2026-047",
      shipmentId: "SHP-2026-025",
      orderType: "FOB",
      customerId: "CUS-US-03",
      customerName: "Atlantic Home & Living Corp.",
      clearanceStatus: "FOB Origin Handover Complete (No US Import Clearance)",
      clearanceCharges: "$0.00 (Customer Forwarder)",
      requiredDocs: [
        { type: "Packing List", status: "Shared", version: "v1", file: "PL_ORD-047.pdf", superseded: null },
        { type: "Commercial Invoice", status: "Shared", version: "v1", file: "CI_ORD-047.pdf", superseded: null },
        { type: "FOB Origin Handover Receipt", status: "Shared", version: "v1", file: "FOB_Handover_Receipt_047.pdf", superseded: null }
      ]
    },
    {
      orderId: "ORD-2026-042",
      shipmentId: "SHP-2026-042",
      orderType: "Direct Warehouse",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      clearanceStatus: "Cleared & Delivered (POD Archived)",
      clearanceCharges: "$1,540.00",
      requiredDocs: [
        { type: "Bill of Lading", status: "Shared", version: "v1", file: "HLCU8812094_BL.pdf", superseded: null },
        { type: "Packing List", status: "Shared", version: "v1", file: "PL_ORD-042.pdf", superseded: null },
        { type: "Commercial Invoice", status: "Shared", version: "v1", file: "CI_ORD-042.pdf", superseded: null },
        { type: "Entry Sheet", status: "Shared", version: "v1", file: "CBP_Entry_042.pdf", superseded: null },
        { type: "Arrival Note", status: "Shared", version: "v1", file: "LA_Arrival_042.pdf", superseded: null },
        { type: "Delivery Note (POD)", status: "Shared", version: "v1", file: "POD_Signed_ORD-2026-042.pdf", superseded: null }
      ]
    }
  ],

  payments: [
    {
      id: "PAY-2026-101",
      date: "2026-11-28",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      orderId: "ORD-2026-051",
      invoiceAmount: 31000,
      earlyPayDiscount: 310,
      amount: 30690,
      mode: "Wire Transfer (ACH)",
      reference: "ACH-889120-HH",
      type: "Early Full Settlement (1% Early-Pay Discount Applied)",
      recordedBy: "Neha Desai"
    },
    {
      id: "PAY-2026-098",
      date: "2026-11-19",
      customerId: "CUS-US-02",
      customerName: "Midwest Retail Group Inc.",
      orderId: "ORD-2026-049",
      invoiceAmount: 39000,
      earlyPayDiscount: 0,
      amount: 11700,
      mode: "Wire Transfer",
      reference: "WT-441022-MRG",
      type: "30% Advance Payment",
      recordedBy: "Neha Desai"
    },
    {
      id: "PAY-2026-094",
      date: "2026-10-06",
      customerId: "CUS-US-01",
      customerName: "Harborview Hospitality Supply LLC",
      orderId: "ORD-2026-042",
      invoiceAmount: 42000,
      earlyPayDiscount: 420,
      amount: 41580,
      mode: "Wire Transfer",
      reference: "ACH-771200-HH",
      type: "Early Full Settlement (1% Early-Pay Discount Applied)",
      recordedBy: "Neha Desai"
    }
  ],

  notifications: [
    { id: "NTF-1", time: "10 mins ago", type: "Approval Pending", targetRole: "COO", title: "QTN-2026-0142 awaiting COO Approval", detail: "Updated costing & margin for Midwest Retail (Bamboo Robe) submitted by Rohan Sharma." },
    { id: "NTF-2", time: "25 mins ago", type: "Commission Matured", targetRole: "Accounts / COO", title: "Commission Unlocked: ORD-2026-042 ($1,470)", detail: "60-day term matured on 2026-11-24 for Daniel Mercer (customer paid early w/ 1% rebate)." },
    { id: "NTF-3", time: "42 mins ago", type: "Shipment ETA Alert", targetRole: "Logistics / Sales", title: "ETA Changed on SHP-2026-031 (ORD-2026-051)", detail: "Expected US arrival shifted from 2026-12-19 to 2026-12-22 due to berth congestion." },
    { id: "NTF-4", time: "1 day ago", type: "Payment Overdue", targetRole: "Accounts", title: "Overdue Balance: Atlantic Home & Living ($33,600)", detail: "ORD-2026-047 due date 2026-11-30 passed; sales commission for Carlos Vega blocked." }
  ],

  emailTemplates: [
    { id: "TPL-01", name: "Approved Quotation to Customer", subject: "CVH Quotation {{quotation_no}} — {{item_summary}}", variables: "{{customer_name}}, {{quotation_no}}, {{order_type}}, {{early_pay_terms}}, {{pdf_link}}" },
    { id: "TPL-02", name: "Manufacturer Quote Request (New Item)", subject: "CVH Sourcing Request: {{item_name}} (Qty: {{qty}})", variables: "{{supplier_name}}, {{design_files}}, {{required_date}}" },
    { id: "TPL-03", name: "Supplier PO Release (Post COO Approval)", subject: "Purchase Order {{supplier_po_no}} — {{order_type}}", variables: "{{supplier_name}}, {{supplier_po_no}}, {{item_table}}, {{origin_port}}" },
    { id: "TPL-04", name: "Customer Early-Pay Offer & Arrival Notice", subject: "Invoice & Early-Pay {{early_pay_pct}}% Discount Offer — {{order_id}}", variables: "{{customer_name}}, {{order_id}}, {{early_pay_cutoff}}, {{due_date}}" }
  ],

  communicationLog: [
    { date: "2026-11-28 11:05", record: "ORD-2026-051", channel: "System Email -> Customer", fromTo: "Neha Desai -> mvance@harborviewsupply.com", subject: "Payment Receipt & 1% Early-Pay Discount ($310) Confirmed", attachment: "Receipt_PAY-2026-101.pdf" },
    { date: "2026-12-12 11:04", record: "ENQ-2026-090", channel: "Sourcing Email -> Manufacturer", fromTo: "Rohan Sharma -> rajesh@arvindhome.in", subject: "Design & Spec for Custom Bamboo Waffle Bathrobe", attachment: "Midwest_Bamboo_Robe_Sketch.pdf" },
    { date: "2026-11-16 09:15", record: "ENQ-2026-089", channel: "Original Customer Email", fromTo: "mvance@harborviewsupply.com -> sales@cvh.com", subject: "FW: Harborview Q1 Bath Towel Requirement", attachment: "FW_Harborview_Q1_Towel_Req.eml" }
  ],

  auditTrail: [
    { id: "AUD-5018", time: "2026-12-14 09:30:14", user: "Rohan Sharma (Sourcing)", action: "UPDATE / SUBMIT", module: "M4 / M3", record: "QTN-2026-0142", prevVal: "Draft ($0.00)", newVal: "Pending COO Approval (Mfg $8.90 -> Sell $15.10)" },
    { id: "AUD-5017", time: "2026-12-13 18:40:02", user: "Imran Khan (QC Inspector)", action: "CREATE / SUBMIT", module: "M7", record: "QC-2026-034", prevVal: "—", newVal: "Final QC Pass (4 images) -> Pending COO Approval" },
    { id: "AUD-5016", time: "2026-11-28 11:02:19", user: "Neha Desai (Accounts)", action: "PAYMENT + HOLD", module: "M10", record: "ORD-2026-051", prevVal: "Unpaid ($31,000)", newVal: "Early Paid $30,690 (1% Disc $310) | Rep Comm $1,085 Held till 2027-01-17" },
    { id: "AUD-5015", time: "2026-12-10 11:05:33", user: "Vikram Patel (COO)", action: "REJECT", module: "M6", record: "QTN-2026-0140", prevVal: "Pending Approval", newVal: "Edit Required (Freight estimate outdated)" },
    { id: "AUD-5014", time: "2026-12-09 16:12:08", user: "Aarav Mehta (Main Admin)", action: "PERMISSION_CHANGE", module: "M1", record: "Role: Sales", prevVal: "Costing View = false", newVal: "Cost/Margin Visibility = Restricted" }
  ],

  // Complete First-to-Last Lifecycle History (Enquiry -> Quote -> COO -> PO -> Production -> QC & Photos -> Tracking -> Docs -> Payment -> Commission)
  historyEvents: [
    { id: "HIS-101", timestamp: "2026-11-16 09:15", category: "Enquiry & Quote", orderId: "ORD-2026-051", enquiryId: "ENQ-2026-089", quotationId: "QTN-2026-0141", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Priya Nair (Sales)", title: "Customer Enquiry Recorded (ENQ-2026-089)", detail: "Email enquiry for 5,000 pcs 600 GSM Cotton Bath Towels (Direct Warehouse). Product check matched PRD-1001.", files: ["FW_Harborview_Q1_Towel_Req.eml", "Harborview_Label_Placement.png"] },
    { id: "HIS-102", timestamp: "2026-11-17 16:10", category: "Enquiry & Quote", orderId: "ORD-2026-051", enquiryId: "ENQ-2026-089", quotationId: "QTN-2026-0141", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Priya Nair (Sales)", title: "Quotation QTN-2026-0141 (v1 -> v2) Prepared & Submitted", detail: "Selling $6.20/pc ($31,000 total) with Net 60 + 1% Early-Pay Discount terms; locked for COO review.", files: ["QTN-2026-0141_v2.pdf"] },
    { id: "HIS-103", timestamp: "2026-11-18 14:10", category: "Approvals & Status", orderId: "ORD-2026-051", enquiryId: "ENQ-2026-089", quotationId: "QTN-2026-0141", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Vikram Patel (COO)", title: "COO Approved Quotation & Customer PO Converted to ORD-2026-051", detail: "Customer approved QTN-2026-0141 (PO: HH-PO-8841). Auto-generated Supplier PO CVH-SPO-2026-051 to Arvind Home Textiles. Salesperson Daniel Mercer (3.5% = $1,085, 60d unlock 2027-01-17).", files: ["HH-PO-8841.pdf", "CVH-SPO-2026-051.pdf"] },
    { id: "HIS-104", timestamp: "2026-11-23 17:30", category: "QC & Photos", orderId: "ORD-2026-051", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Imran Khan (QC Inspector)", title: "Final QC Passed & 2 Inspection Photos Uploaded (Panipat)", detail: "Measured 604 GSM avg, hem double-stitch & label placement passed. COO approved QC release to shipping.", files: ["Panipat_Towel_Lot.jpg", "Carton_Load_Mundra.jpg"] },
    { id: "HIS-105", timestamp: "2026-11-24 20:00", category: "Tracking & Docs", orderId: "ORD-2026-051", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Sarah Jenkins (Logistics)", title: "Shipment SHP-2026-031 Departed Mundra Port + Docs Uploaded", detail: "Maersk Emerald departed Mundra -> Port of LA. Uploaded Bill of Lading (v2), Commercial Invoice, Packing List, Seaway Bill.", files: ["MAEU992841002_BL_v2.pdf", "CI_ORD-051.pdf", "PL_ORD-051.pdf"] },
    { id: "HIS-106", timestamp: "2026-11-28 11:02", category: "Payments & Commission", orderId: "ORD-2026-051", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Neha Desai (Accounts)", title: "Early Payment Recorded (1% Discount -$310) & Commission Held", detail: "Harborview paid $30,690 early (ACH-889120-HH). Daniel Mercer's $1,085 commission stays HELD in 60-day escrow until 2027-01-17.", files: ["Receipt_PAY-2026-101.pdf"] },
    { id: "HIS-107", timestamp: "2026-12-13 08:20", category: "Tracking & Docs", orderId: "ORD-2026-051", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Sarah Jenkins (Logistics)", title: "3rd-Party Tracking Update: US ETA Shifted to 2026-12-22", detail: "Vessel in Pacific Transit (480 NM SW of LA). Previous ETA 2026-12-19 shifted +3 days due to Long Beach berth congestion.", files: [] },

    { id: "HIS-108", timestamp: "2026-11-10 10:00", category: "Approvals & Status", orderId: "ORD-2026-049", quotationId: "QTN-2026-0136", customerId: "CUS-US-02", supplierId: "SUP-PK-01", productId: "PRD-1002", salesRepId: "REP-02", actor: "Priya Nair (Sales)", title: "Order ORD-2026-049 Created (POE Savannah)", detail: "2,000 Queen Sheet Sets ($39,000) placed with Faisalabad Loom Works. Net 60 + 1.5% Early-Pay terms.", files: ["MRG-PO-3310.pdf"] },
    { id: "HIS-109", timestamp: "2026-11-19 14:15", category: "Payments & Commission", orderId: "ORD-2026-049", customerId: "CUS-US-02", supplierId: "SUP-PK-01", productId: "PRD-1002", salesRepId: "REP-02", actor: "Neha Desai (Accounts)", title: "30% Advance Payment Received ($11,700)", detail: "Wire WT-441022-MRG received; $27,300 pending.", files: [] },
    { id: "HIS-110", timestamp: "2026-12-04 12:00", category: "Approvals & Status", orderId: "ORD-2026-049", customerId: "CUS-US-02", supplierId: "SUP-PK-01", productId: "PRD-1002", salesRepId: "REP-02", actor: "Vikram Patel (COO)", title: "Order Amendment v1.1 Approved", detail: "Carton barcode specification updated and re-approved by COO.", files: [] },
    { id: "HIS-111", timestamp: "2026-12-13 18:40", category: "QC & Photos", orderId: "ORD-2026-049", customerId: "CUS-US-02", supplierId: "SUP-PK-01", productId: "PRD-1002", salesRepId: "REP-02", actor: "Imran Khan (QC Inspector)", title: "Final QC Completed (4/4 Passed) & 4 Photos Submitted to COO", detail: "Faisalabad Final Inspection QC-2026-034 submitted with 4 S3 photos; awaiting COO release.", files: ["Sheet_Weave_Macro.jpg", "AQL_Sample_Table.jpg", "Carton_Barcode_Label.jpg", "Moisture_Meter_Reading.jpg"] },

    { id: "HIS-112", timestamp: "2026-10-01 09:00", category: "Approvals & Status", orderId: "ORD-2026-047", quotationId: "QTN-2026-0131", customerId: "CUS-US-03", supplierId: "SUP-CN-01", productId: "PRD-1003", salesRepId: "REP-03", actor: "Carlos Vega", title: "Order ORD-2026-047 Created (FOB Ningbo)", detail: "6,000 Collapsible Storage Bins ($33,600) with $500 Fixed Early-Pay offer.", files: ["AHL-PO-1904.pdf"] },
    { id: "HIS-113", timestamp: "2026-11-12 15:30", category: "Tracking & Docs", orderId: "ORD-2026-047", customerId: "CUS-US-03", supplierId: "SUP-CN-01", productId: "PRD-1003", salesRepId: "REP-03", actor: "Sarah Jenkins (Logistics)", title: "FOB Handover Completed at Ningbo Port", detail: "Customer's forwarder collected cargo at Ningbo CFS; signed handover receipt archived.", files: ["FOB_Handover_Receipt_047.pdf"] },

    { id: "HIS-114", timestamp: "2026-09-25 10:30", category: "Approvals & Status", orderId: "ORD-2026-042", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Daniel Mercer", title: "Order ORD-2026-042 Created ($42,000)", detail: "6,800 Bath Towels, Net 60 + 1% Early Pay, 3.5% commission ($1,470).", files: ["HH-PO-8702.pdf"] },
    { id: "HIS-115", timestamp: "2026-10-06 11:20", category: "Payments & Commission", orderId: "ORD-2026-042", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "Neha Desai (Accounts)", title: "Early Settlement ($41,580, 1% Disc -$420) & 60d Hold Started", detail: "Paid early on Day 11; commission $1,470 held until 2026-11-24.", files: [] },
    { id: "HIS-116", timestamp: "2026-11-24 00:01", category: "Payments & Commission", orderId: "ORD-2026-042", customerId: "CUS-US-01", supplierId: "SUP-IN-01", productId: "PRD-1001", salesRepId: "REP-01", actor: "System Scheduler", title: "60-Day Term Matured — Commission $1,470 Unlocked for Payout", detail: "Daniel Mercer's commission transitioned from Held to Eligible for Payout.", files: [] },

    { id: "HIS-117", timestamp: "2026-12-12 11:04", category: "Enquiry & Quote", enquiryId: "ENQ-2026-090", quotationId: "QTN-2026-0142", customerId: "CUS-US-02", supplierId: "SUP-IN-01", salesRepId: "REP-02", actor: "Rohan Sharma (Sourcing)", title: "New-Item Enquiry ENQ-2026-090 Routed to Supplier Selection & Costing", detail: "Bamboo Waffle Bathrobe (2,400 pcs) routed to Arvind Home Textiles; costing updated & submitted to COO.", files: ["Midwest_Bamboo_Robe_Sketch.pdf", "Arvind_Quote_Robe.pdf"] }
  ],

  migrationBatches: [
    { entity: "Suppliers (India, Pakistan, China)", sheetName: "CVH_Suppliers_Master_2026.xlsx", sourceRows: 42, cleansedRows: 40, duplicatesRemoved: 2, importedRows: 40, status: "Reconciled & Confirmed" },
    { entity: "Customers (US)", sheetName: "CVH_US_Customers.xlsx", sourceRows: 28, cleansedRows: 28, duplicatesRemoved: 0, importedRows: 28, status: "Reconciled & Confirmed" },
    { entity: "Products & Price History", sheetName: "CVH_Product_Costing_Sheet.xlsx", sourceRows: 315, cleansedRows: 310, duplicatesRemoved: 5, importedRows: 310, status: "Pending CVH Sign-off" },
    { entity: "Open Customer Orders & POs", sheetName: "Active_Orders_Tracker_Dec.xlsx", sourceRows: 24, cleansedRows: 24, duplicatesRemoved: 0, importedRows: 24, status: "Validated in Staging" },
    { entity: "Open Payment Balances & Rep Commissions", sheetName: "Receivables_Commissions_Dec.xlsx", sourceRows: 19, cleansedRows: 19, duplicatesRemoved: 0, importedRows: 19, status: "Validated in Staging" }
  ],

  systemQaData: {
    stack: [
      { component: "Admin Panel (Frontend)", tech: "Next.js", status: "Configured" },
      { component: "Backend Application", tech: "Node.js / NestJS", status: "Configured" },
      { component: "Database", tech: "MongoDB", status: "Configured" },
      { component: "File Storage (Designs, QC Images, Docs)", tech: "AWS S3 (Private Bucket)", status: "Configured" },
      { component: "API Communication", tech: "REST APIs", status: "Configured" },
      { component: "Email Delivery & Cloud Infra", tech: "[To be confirmed with CVH]", status: "Pending Confirmation" }
    ],
    qaChecks: [
      { suite: "Unit & Backend API Testing", scope: "All 14 modules REST endpoints + Commission Maturity API", status: "Ready for Execution" },
      { suite: "RBAC & Permission Matrix Testing", scope: "View/Add/Edit/Delete + Cost/Margin Hide + QC Record Scope", status: "Test Cases Defined" },
      { suite: "COO Approval & Rejection Lock Testing", scope: "5 Confirmed Steps + Edit-Only Return", status: "Test Cases Defined" },
      { suite: "E2E Order Type Flows", scope: "FOB, POE, and Direct Warehouse End-to-End", status: "Test Cases Defined" },
      { suite: "Early-Pay Discount & 60-Day Commission Release QA", scope: "1% Early Pay + Commission Escrow Lock till Day 60", status: "Test Cases Defined" }
    ],
    securityAndDocs: [
      "Encrypted credentials & session expiry handling",
      "Encryption in transit (TLS) and at rest",
      "Private AWS S3 signed-URL access for QC images & port docs",
      "Technical Docs: Architecture, MongoDB Schema, OpenAPI/REST Docs, Admin Guide",
      "Operational Training: Main Admin, COO, Sales, Sourcing, QC, Logistics & Accounts"
    ]
  }
};
