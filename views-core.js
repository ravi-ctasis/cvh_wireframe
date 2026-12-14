// ============================================================================
// views-core.js — Auth, Dashboard, Reports, COO Approvals,
// Step 1: Enquiries, Step 2: Supplier Quotes & Costing, Step 3: Quotations
// ============================================================================

window.CVH_VIEWS = window.CVH_VIEWS || {};

window.CVH_VIEWS.renderFlowStrip = function (activeStep) {
  const steps = [
    { num: 1, key: "enquiries", title: "Customer Enquiries", count: `${CVH_DATA.enquiries.length} Enquiries` },
    { num: 2, key: "costing", title: "Supplier Quotes & Costing", count: `${CVH_DATA.newItemSourcing.length} Sourcing` },
    { num: 3, key: "quotations", title: "Customer Quotations", count: `${CVH_DATA.quotations.length} Quotes` },
    { num: 4, key: "orders", title: "Orders & Supplier POs", count: `${CVH_DATA.orders.length} Orders` },
    { num: 5, key: "production-qc", title: "Production & QC", count: `${CVH_DATA.productions.length} Lots` },
    { num: 6, key: "shipping", title: "Shipping & Port Docs", count: `${CVH_DATA.shipments.length} Shipments` },
    { num: 7, key: "payments", title: "Payments & Commissions", count: `${CVH_DATA.payments.length} Receipts` }
  ];
  return `
    <div class="flow-strip">
      ${steps.map(s => `
        <button class="flow-step ${activeStep === s.num ? "active" : ""}" onclick="CVH_APP.navigate('${s.key}')">
          <div class="flow-step-top"><span>STEP ${s.num}</span><span>&rarr;</span></div>
          <div class="flow-step-title">${s.title}</div>
          <div class="flow-step-count">${s.count}</div>
        </button>
      `).join("")}
    </div>
  `;
};

window.CVH_VIEWS.renderAuth = function (state) {
  return `
    <div class="auth-screen">
      <div class="auth-card">
        <div class="flex-between mb-12">
          <div style="display:flex; align-items:center; gap:10px;">
            <div class="brand-logo">CVH</div>
            <div>
              <div class="brand-title">CVH Order-to-Delivery</div>
              <div class="brand-sub">Internal Staff Sign In</div>
            </div>
          </div>
        </div>
        ${state.authError ? `<div class="banner banner-danger"><div>${state.authError}</div></div>` : ""}
        <div class="form-group"><label class="form-label">Email</label><input class="input" type="email" value="aarav@cvh-platform.com" /></div>
        <div class="form-group"><label class="form-label">Password</label><input class="input" type="password" value="••••••••••••" /></div>
        <div class="form-group">
          <label class="flex-gap small"><input type="checkbox" ${state.authOtpStep ? "checked" : ""} onchange="CVH_APP.toggleAuthOtp(this.checked)" /><span>Require OTP Verification [Configurable]</span></label>
        </div>
        ${state.authOtpStep ? `<div class="form-group"><label class="form-label">OTP Code</label><input class="input mono" value="482910" maxlength="6" /></div>` : ""}
        <div class="form-group">
          <label class="form-label">Select User Role (Demo Preview)</label>
          <select id="login-role-pick" class="select">
            ${CVH_DATA.roles.map(r => `<option value="${r.id}">${r.name} — ${r.userLabel}</option>`).join("")}
          </select>
        </div>
        <button class="btn btn-primary" style="width:100%;" onclick="CVH_APP.loginAsRole(document.getElementById('login-role-pick').value)">Sign In</button>
        <div class="flex-between mt-12">
          <button class="link-btn small" onclick="CVH_APP.openPasswordResetModal()">Forgot Password?</button>
          <button class="link-btn small" onclick="CVH_APP.simulateAuthError()">Test Auth Error</button>
        </div>
      </div>
    </div>
  `;
};

window.CVH_VIEWS.renderDashboard = function (state) {
  const role = CVH_APP.getCurrentRole();
  const canMoney = role.canSeeCostMargin;
  const fCust = state.dashFilterCustomer || "ALL";
  const fSup = state.dashFilterSupplier || "ALL";
  const orders = CVH_DATA.orders.filter(o => (fCust === "ALL" || o.customerId === fCust) && (fSup === "ALL" || o.supplierId === fSup));
  const pendingApprovals = CVH_DATA.approvalQueue.filter(a => a.status === "Pending Approval");
  const totalPending = orders.reduce((s, o) => s + o.pendingAmount, 0);
  const totalOverdue = orders.reduce((s, o) => s + o.dueAmount, 0);
  const heldComm = orders.filter(o => o.commissionStatus.startsWith("Held")).reduce((s, o) => s + o.commissionAmount, 0);

  return `
    <div class="page-head">
      <div>
        <h1>Business Overview Dashboard</h1>
        <p class="page-desc">Follow the 7-step Order-to-Delivery workflow below, or click any summary card to inspect records.</p>
      </div>
      <div class="page-actions">
        <select class="select" style="width:auto;" onchange="CVH_APP.setDashFilter('customer', this.value)">
          <option value="ALL">All Customers</option>
          ${CVH_DATA.customers.map(c => `<option value="${c.id}" ${fCust === c.id ? "selected" : ""}>${c.company}</option>`).join("")}
        </select>
        <select class="select" style="width:auto;" onchange="CVH_APP.setDashFilter('supplier', this.value)">
          <option value="ALL">All Suppliers</option>
          ${CVH_DATA.suppliers.map(s => `<option value="${s.id}" ${fSup === s.id ? "selected" : ""}>${s.name}</option>`).join("")}
        </select>
      </div>
    </div>

    ${CVH_VIEWS.renderFlowStrip(0)}

    <div class="grid-4 mb-12">
      <div class="kpi-card clickable" onclick="CVH_APP.navigate('orders')">
        <div class="kpi-label">Active Orders &amp; POs</div>
        <div class="kpi-val">${orders.filter(o => o.status !== "Closed" && o.status !== "Delivered").length} / ${orders.length}</div>
        <div class="kpi-sub">FOB, POE &amp; Direct Warehouse</div>
      </div>
      <div class="kpi-card clickable" onclick="CVH_APP.navigate('approvals')">
        <div class="kpi-label">COO Pending Approvals</div>
        <div class="kpi-val" style="color:var(--warn-text);">${pendingApprovals.length}</div>
        <div class="kpi-sub">Awaiting COO decision</div>
      </div>
      <div class="kpi-card clickable" onclick="CVH_APP.navigate('payments')">
        <div class="kpi-label">Pending / Overdue Payments</div>
        <div class="kpi-val">${canMoney ? `$${totalPending.toLocaleString()} / $${totalOverdue.toLocaleString()}` : "Restricted"}</div>
        <div class="kpi-sub">Customer receivables</div>
      </div>
      <div class="kpi-card clickable" onclick="CVH_APP.navigate('payments'); CVH_APP.setPayTab('commissions');">
        <div class="kpi-label">Commissions Held (60-Day Rule)</div>
        <div class="kpi-val">$${heldComm.toLocaleString()}</div>
        <div class="kpi-sub">Unlocks after 60-day term</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Pending COO Approvals</span>
          <button class="btn btn-sm" onclick="CVH_APP.navigate('approvals')">View All</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Step</th><th>Record</th><th>Customer</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${pendingApprovals.length ? pendingApprovals.slice(0, 4).map(a => `
                <tr>
                  <td><span class="badge badge-warn">${a.stepType}</span></td>
                  <td class="mono">${a.recordId}</td>
                  <td>${a.customerName}</td>
                  <td class="right"><button class="btn btn-sm btn-primary" onclick="CVH_APP.openApprovalModal('${a.id}')">Review</button></td>
                </tr>
              `).join("") : `<tr><td colspan="4" class="muted">No pending COO approvals.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Recent Orders &amp; Current Stage</span>
          <button class="btn btn-sm" onclick="CVH_APP.navigate('orders')">All Orders</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Type</th><th>Status</th><th class="right">Open</th></tr></thead>
            <tbody>
              ${orders.slice(0, 4).map(o => `
                <tr>
                  <td class="mono"><strong>${o.id}</strong></td>
                  <td>${o.customerName}</td>
                  <td><span class="badge badge-dark">${o.orderType}</span></td>
                  <td><span class="badge badge-info">${o.status}</span></td>
                  <td class="right"><button class="btn btn-sm" onclick="CVH_APP.openOrderDetail('${o.id}')">Open</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
};

window.CVH_VIEWS.renderReports = function () {
  const pendingCount = CVH_DATA.approvalQueue.filter(a => a.status === "Pending Approval").length;
  return `
    <div class="page-head">
      <div>
        <h1>Reports &amp; Exports</h1>
        <p class="page-desc">Generate and export business reports in Spreadsheet (.csv) or Printable PDF format.</p>
      </div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Report Name</th><th>Details Included</th><th>Records</th><th class="right">Export</th></tr></thead>
          <tbody>
            ${[
              { name: "Orders & Supplier POs Report", scope: "All FOB, POE & Direct Warehouse orders", count: CVH_DATA.orders.length, key: "orders" },
              { name: "Supplier-Wise Orders Report", scope: "Orders across India, Pakistan & China suppliers", count: CVH_DATA.suppliers.length, key: "suppliers" },
              { name: "Customer-Wise Sales & Balances", scope: "Sales, cash collected, early-pay discounts & due", count: CVH_DATA.customers.length, key: "sales" },
              { name: "QC Inspection Reports", scope: "Inspector assignments, pass/fail & COO decisions", count: CVH_DATA.productions.length, key: "qc" },
              { name: "Shipments & Import Tracking", scope: "Carriers, origin/destination ports & US ETA", count: CVH_DATA.shipments.length, key: "shipments" },
              { name: "Receivables & 60-Day Sales Commissions", scope: "Customer dues, early-pay rebates & rep payouts", count: CVH_DATA.orders.length, key: "commissions" },
              { name: "COO Approvals Pending Report", scope: "Locked items awaiting COO approval", count: pendingCount, key: "approvals" }
            ].map(rep => `
              <tr>
                <td><div class="cell-main">${rep.name}</div></td>
                <td class="muted">${rep.scope}</td>
                <td class="mono">${rep.count}</td>
                <td class="right">
                  <div class="flex-gap" style="justify-content:flex-end;">
                    <button class="btn btn-sm" onclick="CVH_APP.exportReport('${rep.key}', 'CSV')">Export CSV</button>
                    <button class="btn btn-sm btn-primary" onclick="CVH_APP.exportReport('${rep.key}', 'PDF')">Print PDF</button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.CVH_VIEWS.renderApprovals = function (state) {
  const role = CVH_APP.getCurrentRole();
  const fType = state.aprFilterType || "ALL";
  const queue = CVH_DATA.approvalQueue.filter(a => fType === "ALL" || a.stepType === fType);

  return `
    <div class="page-head">
      <div>
        <h1>COO Approval Queue</h1>
        <p class="page-desc">Review and approve or reject items at each main stage. Rejections return only that record for editing.</p>
      </div>
      <div class="page-actions">
        <span class="badge ${role.canApproveReject ? "badge-success" : "badge-warn"}">
          ${role.canApproveReject ? "COO Approve/Reject Enabled" : "Switch Role to COO to Approve / Reject"}
        </span>
      </div>
    </div>

    <div class="card">
      <div class="filter-bar">
        <select class="select" onchange="CVH_APP.setAprFilter('type', this.value)">
          <option value="ALL">All Approval Types</option>
          <option value="Quotation Pre-Send" ${fType === "Quotation Pre-Send" ? "selected" : ""}>Quotation Pre-Send</option>
          <option value="Final Supplier Selection (New Item)" ${fType === "Final Supplier Selection (New Item)" ? "selected" : ""}>Final Supplier Selection</option>
          <option value="Quotation Updated w/ Costing & Margin" ${fType === "Quotation Updated w/ Costing & Margin" ? "selected" : ""}>Costing-Updated Quotation</option>
          <option value="Supplier PO Release to Production" ${fType === "Supplier PO Release to Production" ? "selected" : ""}>Supplier PO Release</option>
          <option value="QC Inspection Report" ${fType === "QC Inspection Report" ? "selected" : ""}>QC Inspection Report</option>
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Step</th><th>Record ID</th><th>Customer</th><th>Supplier</th><th>Submitted</th><th>Status</th><th class="right">Action</th></tr></thead>
          <tbody>
            ${queue.map(a => `
              <tr>
                <td><div class="cell-main">${a.stepType}</div></td>
                <td class="mono">${a.recordId}</td>
                <td>${a.customerName}</td>
                <td>${a.supplierName}</td>
                <td class="small muted">${a.submittedBy} &bull; ${a.ageHours}h ago</td>
                <td><span class="badge ${a.status === "Approved" ? "badge-success" : a.status.includes("Rejected") ? "badge-danger" : "badge-warn"}">${a.status}</span></td>
                <td class="right"><button class="btn btn-sm btn-primary" onclick="CVH_APP.openApprovalModal('${a.id}')">Review</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><span class="card-title">Past Approval Decisions</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Record</th><th>Step</th><th>Decision</th><th>Remarks</th></tr></thead>
          <tbody>
            ${CVH_DATA.approvalHistory.map(h => `
              <tr>
                <td class="mono small">${h.time}</td>
                <td class="mono">${h.recordId}</td>
                <td>${h.step}</td>
                <td><span class="badge ${h.decision === "Approved" ? "badge-success" : "badge-danger"}">${h.decision}</span></td>
                <td class="small">${h.remarks}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

// ---------- STEP 1: Customer Enquiries ----------
window.CVH_VIEWS.renderEnquiries = function () {
  const role = CVH_APP.getCurrentRole();
  const perms = role.permissions.enquiries || { add: false };
  return `
    ${CVH_VIEWS.renderFlowStrip(1)}
    <div class="page-head">
      <div>
        <h1>Step 1: Customer Enquiries</h1>
        <p class="page-desc">Record customer requests and designs, then route new items to Supplier Quotes (Step 2) or existing items to Customer Quotation (Step 3).</p>
      </div>
      <div class="page-actions">
        ${perms.add ? `<button class="btn btn-primary" onclick="CVH_APP.openNewEnquiryModal()">+ New Enquiry</button>` : ""}
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Enquiry ID</th><th>Date &amp; Channel</th><th>Customer</th><th>Requested Item</th><th>Order Type</th><th>Product Check</th><th class="right">Next Step</th></tr></thead>
          <tbody>
            ${CVH_DATA.enquiries.map(e => `
              <tr>
                <td class="mono"><strong>${e.id}</strong></td>
                <td><div class="cell-main">${e.date}</div><div class="cell-sub">${e.channel}</div></td>
                <td><div class="cell-main">${e.customerName}</div><div class="cell-sub">Sales: ${e.salesRepName}</div></td>
                <td><div class="cell-main">${e.itemSummary}</div><div class="cell-sub">Design: ${e.designFile}</div></td>
                <td><span class="badge badge-dark">${e.orderType}</span></td>
                <td>${e.isNewItem ? `<span class="badge badge-warn">New Item</span>` : `<span class="badge badge-success">Existing Item</span>`}</td>
                <td class="right">
                  ${e.isNewItem
                    ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openSourcingForEnquiry('${e.id}')">Get Supplier Quotes &rarr;</button>`
                    : `<button class="btn btn-sm btn-primary" onclick="CVH_APP.createQuoteFromEnquiry('${e.id}')">Prepare Quote &rarr;</button>`}
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

// ---------- STEP 2: Supplier Quotes & Multi-Currency Costing ----------
window.CVH_VIEWS.renderCosting = function (state) {
  const role = CVH_APP.getCurrentRole();
  if (!role.canSeeCostMargin && role.id !== "main_admin") {
    return `${CVH_VIEWS.renderFlowStrip(2)}<div class="banner banner-danger"><div>Costing and manufacturer pricing are hidden for the <strong>${role.name}</strong> role.</div></div>`;
  }
  const activeEnqId = state.activeSourcingEnqId || (CVH_DATA.newItemSourcing[0] && CVH_DATA.newItemSourcing[0].enquiryId);
  const item = CVH_DATA.newItemSourcing.find(s => s.enquiryId === activeEnqId) || CVH_DATA.newItemSourcing[0];
  const cs = item.costingSheet;
  const activeSuppliersCount = CVH_DATA.suppliers.filter(s => s.status === "Active").length;

  return `
    ${CVH_VIEWS.renderFlowStrip(2)}
    <div class="page-head">
      <div>
        <h1>Step 2: Supplier Quotes &amp; Costing</h1>
        <p class="page-desc">Send the enquiry to all active suppliers, compare their quotes, confirm the winning supplier, and calculate selling price.</p>
      </div>
      <div class="page-actions">
        <select class="select" style="width:auto;" onchange="CVH_APP.openSourcingForEnquiry(this.value)">
          ${CVH_DATA.enquiries.map(e => `<option value="${e.id}" ${e.id === item.enquiryId ? "selected" : ""}>${e.id} — ${e.customerName}</option>`).join("")}
        </select>
        <button class="btn btn-primary" onclick="CVH_APP.requestQuotesAllSuppliers('${item.enquiryId}')">Send to All ${activeSuppliersCount} Suppliers</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">2A. All-Supplier Quotations Comparison — ${item.itemName} (${item.qty.toLocaleString()} pcs, ${item.orderType})</span>
        <button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordSupplierQuoteModal('${item.enquiryId}')">+ Add Supplier Quote</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Supplier</th><th>Local Price</th><th>FX Rate</th><th>USD Price</th><th>Lead Time</th><th>Terms</th><th class="right">Select Supplier</th></tr></thead>
          <tbody>
            ${item.manufacturerQuotes.length ? item.manufacturerQuotes.map(mq => {
              const isSel = item.selectedSupplierId === mq.supplierId;
              return `
                <tr>
                  <td><div class="cell-main">${mq.supplier}</div></td>
                  <td class="mono">${mq.currency} ${mq.localPrice}</td>
                  <td class="mono small muted">1 USD = ${mq.fxRate}</td>
                  <td class="mono"><strong>$${mq.priceUsd.toFixed(2)}</strong></td>
                  <td class="mono">${mq.leadDays} days</td>
                  <td class="small">${mq.terms}</td>
                  <td class="right">
                    ${isSel
                      ? `<span class="badge badge-success">Selected (COO)</span>`
                      : `<button class="btn btn-sm btn-primary" onclick="CVH_APP.selectSupplierForItem('${item.enquiryId}', '${mq.supplierId}')">Select Supplier</button>`}
                  </td>
                </tr>
              `;
            }).join("") : `<tr><td colspan="7" class="muted">Click "Send to All Suppliers" or "+ Add Supplier Quote" to collect quotes.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">2B. Costing &amp; Margin Calculator (Live Currency Conversion)</span>
        <span class="badge badge-blue">${cs.localCurrency} &rarr; USD</span>
      </div>
      <div class="grid-4">
        <div class="form-group">
          <label class="form-label">Supplier Currency</label>
          <select id="cs-curr" class="select" onchange="CVH_APP.onCostingCurrencyChange()">
            <option value="INR" ${cs.localCurrency === "INR" ? "selected" : ""}>INR (India)</option>
            <option value="PKR" ${cs.localCurrency === "PKR" ? "selected" : ""}>PKR (Pakistan)</option>
            <option value="CNY" ${cs.localCurrency === "CNY" ? "selected" : ""}>CNY (China)</option>
            <option value="USD" ${cs.localCurrency === "USD" ? "selected" : ""}>USD</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Exchange Rate (1 USD = Local)</label><input id="cs-fx" class="input mono" type="number" step="0.01" value="${cs.exchangeRate}" oninput="CVH_APP.recalcCosting(true)" /></div>
        <div class="form-group"><label class="form-label">Supplier Price (Local)</label><input id="cs-local-mfg" class="input mono" type="number" step="0.01" value="${cs.localMfgPrice}" oninput="CVH_APP.recalcCosting(true)" /></div>
        <div class="form-group"><label class="form-label">Supplier Price (USD)</label><input id="cs-mfg" class="input mono" type="number" step="0.01" value="${cs.mfgPriceUsd.toFixed(2)}" oninput="CVH_APP.recalcCosting(false)" /></div>
        <div class="form-group"><label class="form-label">Ocean Freight / Unit ($)</label><input id="cs-freight" class="input mono" type="number" step="0.01" value="${cs.oceanFreightUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
        <div class="form-group"><label class="form-label">Customs Duty / Unit ($)</label><input id="cs-duty" class="input mono" type="number" step="0.01" value="${cs.customsDutyUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
        <div class="form-group"><label class="form-label">Port Clearance / Unit ($)</label><input id="cs-clear" class="input mono" type="number" step="0.01" value="${cs.portClearanceUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
        <div class="form-group"><label class="form-label">US Trucking ($)</label><input id="cs-truck" class="input mono" type="number" step="0.01" value="${cs.usTruckingUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
      </div>
      <div class="grid-2" style="align-items:end;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">CVH Margin %</label>
          <input id="cs-margin" class="input mono" type="number" step="0.1" value="${cs.appliedMarginPct}" oninput="CVH_APP.recalcCosting(false)" />
        </div>
        <div class="banner banner-info" style="margin-bottom:0;">
          <div>
            <div>Total Cost: <strong id="cs-total-cost" class="mono">$${cs.totalCvhCostUsd.toFixed(2)}</strong>/pc &bull; Selling: <strong id="cs-selling" class="mono">$${cs.sellingPriceUsd.toFixed(2)}</strong>/pc</div>
            <div class="small">Order Total: <strong id="cs-total-order" class="mono">$${Math.round(cs.sellingPriceUsd * item.qty).toLocaleString()}</strong></div>
          </div>
          <button class="btn btn-primary" onclick="CVH_APP.applyCostingToQuote('${item.enquiryId}')">Create Customer Quote &rarr;</button>
        </div>
      </div>
    </div>
  `;
};

// ---------- STEP 3: Customer Quotations ----------
window.CVH_VIEWS.renderQuotations = function () {
  const role = CVH_APP.getCurrentRole();
  const perms = role.permissions.enquiries || { edit: false };
  return `
    ${CVH_VIEWS.renderFlowStrip(3)}
    <div class="page-head">
      <div>
        <h1>Step 3: Customer Quotations</h1>
        <p class="page-desc">Submit quotes for COO approval, email approved quotes to customers, and convert approved quotes into Orders &amp; Supplier POs.</p>
      </div>
    </div>

    ${!role.canSeeCostMargin ? `<div class="banner banner-info"><div>Cost and Margin columns are hidden for the <strong>${role.name}</strong> role.</div></div>` : ""}

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Quote #</th>
              <th>Customer</th>
              <th>Item &amp; Type</th>
              ${role.canSeeCostMargin ? `<th>Cost / Margin</th>` : ""}
              <th>Selling Total</th>
              <th>COO Approval</th>
              <th>Customer Status</th>
              <th class="right">Next Action</th>
            </tr>
          </thead>
          <tbody>
            ${CVH_DATA.quotations.map(q => {
              const pendingApr = CVH_DATA.approvalQueue.find(a => a.recordId === q.id && a.status === "Pending Approval");
              return `
                <tr>
                  <td class="mono"><strong>${q.id}</strong> <span class="badge">${q.version}</span></td>
                  <td><div class="cell-main">${q.customerName}</div><div class="cell-sub">Valid: ${q.validity}</div></td>
                  <td><div class="cell-main">${q.item}</div><div class="cell-sub">${q.qty.toLocaleString()} pcs &bull; ${q.orderType}</div></td>
                  ${role.canSeeCostMargin ? `<td class="mono small">Cost: $${q.cvhUnitCost.toFixed(2)}<br>Margin: ${q.marginPct}%</td>` : ""}
                  <td class="mono"><strong>$${q.totalSelling.toLocaleString()}</strong><div class="cell-sub">$${q.sellingUnitPrice.toFixed(2)} / pc</div></td>
                  <td><span class="badge ${q.cooStatus === "Approved" ? "badge-success" : q.cooStatus === "Edit Required" ? "badge-danger" : "badge-warn"}">${q.cooStatus}</span></td>
                  <td><span class="badge ${q.customerDecision === "Approved" ? "badge-success" : "badge-info"}">${q.customerDecision}</span></td>
                  <td class="right">
                    <div class="flex-gap" style="justify-content:flex-end;">
                      <button class="btn btn-sm" onclick="CVH_APP.openPrintableDoc('quotation', '${q.id}')">Print</button>
                      ${q.cooStatus === "Pending COO Approval" && pendingApr ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openApprovalModal('${pendingApr.id}')">COO Review</button>` : ""}
                      ${q.cooStatus === "Edit Required" && perms.edit ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.resubmitRejectedQuote('${q.id}')">Edit &amp; Resubmit</button>` : ""}
                      ${q.cooStatus === "Approved" && !q.sentToCustomer ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.sendQuoteEmail('${q.id}')">Email Customer</button>` : ""}
                      ${q.cooStatus === "Approved" && q.sentToCustomer && q.customerDecision !== "Approved" ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.markQuoteCustomerApproved('${q.id}')">Mark Approved</button>` : ""}
                      ${q.cooStatus === "Approved" && q.customerDecision === "Approved" && !q.convertedOrderId ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openCreateOrderModal('${q.id}')">Create Order &rarr;</button>` : ""}
                      ${q.convertedOrderId ? `<button class="btn btn-sm" onclick="CVH_APP.openOrderDetail('${q.convertedOrderId}')">Open ${q.convertedOrderId}</button>` : ""}
                    </div>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};
