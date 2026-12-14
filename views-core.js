// ============================================================================
// views-core.js — Auth (M1A), Executive Dashboard & Reports (M12),
// COO Approval Queue (M6), Enquiries & Quotations (M3), Costing Engine (M4)
// ============================================================================

window.CVH_VIEWS = window.CVH_VIEWS || {};

window.CVH_VIEWS.renderAuth = function (state) {
  return `
    <div class="auth-screen">
      <div class="auth-card">
        <div class="flex-between mb-12">
          <div class="brand-mark">
            <div class="brand-logo">CVH</div>
            <div>
              <div class="brand-title">CVH Enterprise Platform</div>
              <div class="brand-sub">Centralized Order-to-Delivery Management</div>
            </div>
          </div>
          <span class="badge badge-blue">Module 1A</span>
        </div>

        <div class="banner banner-info">
          <div><strong>Internal Staff Access:</strong> Customers and manufacturers do not log in; all external communications are sent via email.</div>
        </div>

        ${state.authError ? `<div class="banner banner-danger"><div><strong>Authentication Error:</strong> ${state.authError}</div></div>` : ""}

        <div class="form-group">
          <label class="form-label">Work Email / Username</label>
          <input id="login-email" class="input" type="email" value="aarav@cvh-platform.com" />
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input id="login-pass" class="input" type="password" value="••••••••••••" />
        </div>
        <div class="form-group">
          <label class="flex-gap small">
            <input type="checkbox" ${state.authOtpStep ? "checked" : ""} onchange="CVH_APP.toggleAuthOtp(this.checked)" />
            <span>Require 2FA / OTP Verification <span class="muted">[Configurable]</span></span>
          </label>
        </div>
        ${state.authOtpStep ? `
          <div class="form-group">
            <label class="form-label">6-Digit OTP Code</label>
            <input class="input mono" type="text" value="482910" maxlength="6" />
          </div>
        ` : ""}

        <div class="flex-between mb-12">
          <button class="link-btn small" onclick="CVH_APP.openPasswordResetModal()">Forgot / Reset Password?</button>
          <button class="btn btn-sm" onclick="CVH_APP.simulateAuthError()">Simulate Error</button>
        </div>

        <button class="btn btn-primary" style="width:100%;" onclick="CVH_APP.loginAsRole(document.getElementById('login-role-pick').value)">
          Sign In to Workspace
        </button>

        <div class="form-group mt-12">
          <label class="form-label">Sign In as Role Persona (RBAC Demo)</label>
          <select id="login-role-pick" class="select">
            ${CVH_DATA.roles.map(r => `<option value="${r.id}">${r.name} — ${r.userLabel}</option>`).join("")}
          </select>
        </div>
      </div>
    </div>
  `;
};

window.CVH_VIEWS.renderDashboard = function (state) {
  const role = CVH_APP.getCurrentRole();
  const canSeeMoney = role.canSeeCostMargin;
  const fCust = state.dashFilterCustomer || "ALL";
  const fSup = state.dashFilterSupplier || "ALL";
  const fPeriod = state.dashFilterPeriod || "Q4-2026";
  const tab = state.dashTab || "overview";

  const filteredOrders = CVH_DATA.orders.filter(o =>
    (fCust === "ALL" || o.customerId === fCust) &&
    (fSup === "ALL" || o.supplierId === fSup)
  );
  const activeOrders = filteredOrders.filter(o => o.status !== "Closed" && o.status !== "Delivered");
  const totalPending = filteredOrders.reduce((s, o) => s + o.pendingAmount, 0);
  const totalOverdue = filteredOrders.reduce((s, o) => s + o.dueAmount, 0);
  const heldComm = filteredOrders.filter(o => o.commissionStatus.startsWith("Held")).reduce((s, o) => s + o.commissionAmount, 0);
  const maturedComm = filteredOrders.filter(o => o.commissionStatus.startsWith("Eligible")).reduce((s, o) => s + o.commissionAmount, 0);
  const pendingApprovals = CVH_DATA.approvalQueue.filter(a => a.status === "Pending Approval");

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Executive &amp; Operations Dashboard</h1>
          <span class="badge badge-blue">Module 12</span>
        </div>
        <p class="page-desc">Real-time 360° visibility across orders, suppliers, QC inspections, import tracking, receivables, 60-day sales commissions, and COO approvals.</p>
      </div>
      <div class="page-actions">
        <button class="btn ${tab === "overview" ? "btn-primary" : ""}" onclick="CVH_APP.setDashTab('overview')">Overview</button>
        <button class="btn ${tab === "reports" ? "btn-primary" : ""}" onclick="CVH_APP.setDashTab('reports')">Reports &amp; Export</button>
        ${role.permissions.orders && role.permissions.orders.add ? `<button class="btn btn-dark" onclick="CVH_APP.openCreateOrderModal()">+ Create Custom Order</button>` : ""}
      </div>
    </div>

    <div class="card">
      <div class="filter-bar" style="margin-bottom:0;">
        <span class="small muted"><strong>Global Filters:</strong></span>
        <select class="select" onchange="CVH_APP.setDashFilter('period', this.value)">
          <option value="Q4-2026" ${fPeriod === "Q4-2026" ? "selected" : ""}>Q4 2026</option>
          <option value="DEC-2026" ${fPeriod === "DEC-2026" ? "selected" : ""}>December 2026</option>
          <option value="YTD-2026" ${fPeriod === "YTD-2026" ? "selected" : ""}>Full Year 2026</option>
        </select>
        <select class="select" onchange="CVH_APP.setDashFilter('customer', this.value)">
          <option value="ALL">All US Customers</option>
          ${CVH_DATA.customers.map(c => `<option value="${c.id}" ${fCust === c.id ? "selected" : ""}>${c.company}</option>`).join("")}
        </select>
        <select class="select" onchange="CVH_APP.setDashFilter('supplier', this.value)">
          <option value="ALL">All Manufacturers (IN/PK/CN)</option>
          ${CVH_DATA.suppliers.map(s => `<option value="${s.id}" ${fSup === s.id ? "selected" : ""}>${s.name} (${s.country})</option>`).join("")}
        </select>
        <span class="badge">${role.recordScope}</span>
      </div>
    </div>

    ${tab === "overview" ? `
      <div class="grid-6 mb-12">
        <div class="kpi-card clickable" onclick="CVH_APP.navigate('orders')">
          <div class="kpi-top"><span class="kpi-label">Total / Active POs</span><span class="kpi-icon blue">${CVH_ICONS.orders}</span></div>
          <div class="kpi-val">${filteredOrders.length} / ${activeOrders.length}</div>
          <div class="kpi-sub">FOB, POE &amp; Direct Warehouse</div>
        </div>
        <div class="kpi-card clickable" onclick="CVH_APP.navigate('production-qc')">
          <div class="kpi-top"><span class="kpi-label">Production &amp; QC</span><span class="kpi-icon blue">${CVH_ICONS.qc}</span></div>
          <div class="kpi-val">${CVH_DATA.productions.length}</div>
          <div class="kpi-sub">Active manufacturing lines</div>
        </div>
        <div class="kpi-card clickable" onclick="CVH_APP.navigate('shipping')">
          <div class="kpi-top"><span class="kpi-label">In-Transit Shipments</span><span class="kpi-icon amber">${CVH_ICONS.shipping}</span></div>
          <div class="kpi-val">${CVH_DATA.shipments.filter(s => !s.status.includes("Delivered")).length}</div>
          <div class="kpi-sub">1 ETA change alert active</div>
        </div>
        <div class="kpi-card clickable" onclick="CVH_APP.navigate('payments')">
          <div class="kpi-top"><span class="kpi-label">Pending / Overdue AR</span><span class="kpi-icon red">${CVH_ICONS.payments}</span></div>
          <div class="kpi-val">${canSeeMoney ? `$${(totalPending / 1000).toFixed(1)}k / $${(totalOverdue / 1000).toFixed(1)}k` : "Restricted"}</div>
          <div class="kpi-sub">Customer receivables</div>
        </div>
        <div class="kpi-card clickable" onclick="CVH_APP.navigate('commissions')">
          <div class="kpi-top"><span class="kpi-label">60d Comm Escrow</span><span class="kpi-icon green">${CVH_ICONS.commissions}</span></div>
          <div class="kpi-val">$${heldComm.toLocaleString()} / $${maturedComm.toLocaleString()}</div>
          <div class="kpi-sub">Held (60d) / Eligible payout</div>
        </div>
        <div class="kpi-card clickable" onclick="CVH_APP.navigate('approvals')">
          <div class="kpi-top"><span class="kpi-label">COO Approvals</span><span class="kpi-icon amber">${CVH_ICONS.approvals}</span></div>
          <div class="kpi-val">${pendingApprovals.length}</div>
          <div class="kpi-sub">Locked awaiting decision</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Orders Held by Supplier (Click for Supplier 360°)</span>
            <button class="btn btn-sm" onclick="CVH_APP.navigate('master-data')">All Suppliers</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Manufacturer</th><th>Country</th><th>Orders</th><th>QC Rate</th></tr></thead>
              <tbody>
                ${CVH_DATA.suppliers.filter(s => s.status === "Active").map(s => {
                  const cnt = filteredOrders.filter(o => o.supplierId === s.id).length;
                  return `
                    <tr>
                      <td><button class="link-btn" onclick="CVH_APP.open360('supplier', '${s.id}')">${s.name}</button></td>
                      <td>${s.country}</td>
                      <td class="mono">${cnt} active (${s.orderCount} total)</td>
                      <td><span class="badge badge-success">${s.qcPassRate}</span></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">Customer Sales &amp; Receivables (Click for Customer 360°)</span>
            <button class="btn btn-sm" onclick="CVH_APP.navigate('payments')">Receivables</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>US Customer</th><th>Orders</th><th>Sales</th><th>Paid</th><th>Due / Overdue</th></tr></thead>
              <tbody>
                ${CVH_DATA.customers.map(c => {
                  const co = CVH_DATA.orders.filter(o => o.customerId === c.id);
                  const sales = co.reduce((s, o) => s + o.totalSelling, 0);
                  const paid = co.reduce((s, o) => s + o.paidAmount, 0);
                  const due = co.reduce((s, o) => s + o.dueAmount, 0);
                  return `
                    <tr>
                      <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${c.id}')">${c.company}</button></td>
                      <td class="mono">${co.length}</td>
                      <td class="mono">${canSeeMoney ? "$" + sales.toLocaleString() : "Restricted"}</td>
                      <td class="mono">${canSeeMoney ? "$" + paid.toLocaleString() : "Restricted"}</td>
                      <td class="mono">${canSeeMoney ? (due > 0 ? `<span class="badge badge-danger">$${due.toLocaleString()}</span>` : "$0") : "Restricted"}</td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Salesperson Commissions &amp; 60-Day Maturity (Click for 360°)</span>
            <button class="btn btn-sm" onclick="CVH_APP.navigate('commissions')">Commission Engine</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Salesperson</th><th>Orders</th><th>Held (Early-Paid &lt;60d)</th><th>Eligible (Matured)</th></tr></thead>
              <tbody>
                ${CVH_DATA.salesReps.map(rep => {
                  const ro = CVH_DATA.orders.filter(o => o.salesRepId === rep.id);
                  const held = ro.filter(o => o.commissionStatus.startsWith("Held")).reduce((s, o) => s + o.commissionAmount, 0);
                  const elig = ro.filter(o => o.commissionStatus.startsWith("Eligible")).reduce((s, o) => s + o.commissionAmount, 0);
                  return `
                    <tr>
                      <td><button class="link-btn" onclick="CVH_APP.open360('salesrep', '${rep.id}')">${rep.name}</button><br><span class="small muted">Order-Wise (% or $)</span></td>
                      <td class="mono">${ro.length}</td>
                      <td class="mono">${held > 0 ? `<span class="badge badge-warn">$${held.toLocaleString()}</span>` : "$0"}</td>
                      <td class="mono">${elig > 0 ? `<span class="badge badge-success">$${elig.toLocaleString()}</span>` : "$0"}</td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">COO Pending Approvals Queue</span>
            <button class="btn btn-sm btn-primary" onclick="CVH_APP.navigate('approvals')">Review Queue (${pendingApprovals.length})</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Step</th><th>Record</th><th>Age</th></tr></thead>
              <tbody>
                ${pendingApprovals.map(a => `
                  <tr onclick="CVH_APP.openApprovalModal('${a.id}')" style="cursor:pointer;">
                    <td class="mono">${a.id}</td>
                    <td><span class="badge badge-warn">${a.stepType}</span></td>
                    <td class="mono">${a.recordId}</td>
                    <td class="mono">${a.ageHours}h</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="card-header">
          <span class="card-title">SOW Reports &amp; Export Center</span>
          <span class="small muted">Export formats: Spreadsheet (.csv) &amp; Printable PDF</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Report Name</th><th>Scope</th><th>Rows</th><th>Export</th></tr></thead>
            <tbody>
              ${[
                { name: "1. Orders & POs Report", scope: "Customer Orders & Supplier POs (FOB, POE, Direct Warehouse)", count: CVH_DATA.orders.length, key: "orders" },
                { name: "2. Supplier-Wise Orders Report", scope: "India, Pakistan & China manufacturer order allocations", count: CVH_DATA.suppliers.length, key: "suppliers" },
                { name: "3. Customer-Wise Sales Report", scope: "Total sales, paid, pending & overdue by US customer", count: CVH_DATA.customers.length, key: "sales" },
                { name: "4. QC Inspection Reports", scope: "Production-wise inspector assignments & pass/fail", count: CVH_DATA.productions.length, key: "qc" },
                { name: "5. Shipments & Import Tracking Report", scope: "Carriers, ports, ETA & tracking updates", count: CVH_DATA.shipments.length, key: "shipments" },
                { name: "6. Receivables & Early-Pay Discounts Report", scope: "Paid, early-pay 1% rebates, pending & overdue", count: CVH_DATA.payments.length, key: "receivables" },
                { name: "7. Salesperson 60-Day Commission Report", scope: "Commission escrow holds, 60-day maturity & payouts", count: CVH_DATA.salesReps.length, key: "commissions" },
                { name: "8. Approvals Pending Report", scope: "Records locked awaiting COO decision", count: pendingApprovals.length, key: "approvals" }
              ].map(rep => `
                <tr>
                  <td><strong>${rep.name}</strong></td>
                  <td class="muted">${rep.scope}</td>
                  <td class="mono">${rep.count}</td>
                  <td>
                    <div class="flex-gap">
                      <button class="btn btn-sm" onclick="CVH_APP.exportReport('${rep.key}', 'CSV')">Export CSV</button>
                      <button class="btn btn-sm" onclick="CVH_APP.exportReport('${rep.key}', 'PDF')">Print PDF</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;
};

window.CVH_VIEWS.renderApprovals = function (state) {
  const role = CVH_APP.getCurrentRole();
  const fType = state.aprFilterType || "ALL";
  const fSearch = (state.aprSearch || "").toLowerCase();
  const queue = CVH_DATA.approvalQueue.filter(a =>
    (fType === "ALL" || a.stepType === fType) &&
    (!fSearch || a.customerName.toLowerCase().includes(fSearch) || a.supplierName.toLowerCase().includes(fSearch) || a.recordId.toLowerCase().includes(fSearch))
  );

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>COO Approval &amp; Workflow Engine</h1>
          <span class="badge badge-blue">Module 6</span>
        </div>
        <p class="page-desc">Single approving authority queue across the 5 confirmed gates. Pending records are locked; rejections return for Add / Edit of that record only.</p>
      </div>
      <div class="page-actions">
        <span class="badge ${role.canApproveReject ? "badge-success" : "badge-warn"}">
          ${role.canApproveReject ? "COO Approve/Reject Active" : "View Only (Switch Role to COO to Decide)"}
        </span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Approval Queue (${queue.filter(q => q.status === "Pending Approval").length} Pending)</span>
        <div class="filter-bar" style="margin-bottom:0;">
          <select class="select" onchange="CVH_APP.setAprFilter('type', this.value)">
            <option value="ALL">All 5 Confirmed Approval Steps</option>
            <option value="Quotation Pre-Send" ${fType === "Quotation Pre-Send" ? "selected" : ""}>1. Quotation Pre-Send</option>
            <option value="Final Supplier Selection (New Item)" ${fType === "Final Supplier Selection (New Item)" ? "selected" : ""}>2. Final Supplier Selection</option>
            <option value="Quotation Updated w/ Costing & Margin" ${fType === "Quotation Updated w/ Costing & Margin" ? "selected" : ""}>3. Costing-Updated Quotation</option>
            <option value="Supplier PO Release to Production" ${fType === "Supplier PO Release to Production" ? "selected" : ""}>4. Supplier PO Release</option>
            <option value="QC Inspection Report" ${fType === "QC Inspection Report" ? "selected" : ""}>5. QC Inspection Report</option>
          </select>
          <input class="input" placeholder="Search customer, supplier, ID..." value="${state.aprSearch || ""}" oninput="CVH_APP.setAprFilter('search', this.value)" />
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Step</th><th>Record &amp; Lock</th><th>Customer / Supplier</th><th>Submitted</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${queue.map(a => `
              <tr>
                <td class="mono">${a.id}</td>
                <td><strong>${a.stepType}</strong></td>
                <td><span class="mono">${a.recordId}</span><br><span class="badge small ${a.locked ? "badge-warn" : ""}">${a.locked ? "Locked" : "Unlocked"}</span></td>
                <td>
                  ${a.customerId ? `<button class="link-btn" onclick="CVH_APP.open360('customer', '${a.customerId}')">${a.customerName}</button>` : a.customerName}<br>
                  <span class="small muted">${a.supplierId ? `<button class="link-btn" onclick="CVH_APP.open360('supplier', '${a.supplierId}')">${a.supplierName}</button>` : a.supplierName}</span>
                </td>
                <td>${a.submittedBy}<br><span class="small muted">${a.submittedAt} (${a.ageHours}h)</span></td>
                <td><span class="badge ${a.status === "Approved" ? "badge-success" : a.status.includes("Rejected") ? "badge-danger" : "badge-warn"}">${a.status}</span></td>
                <td><button class="btn btn-sm btn-primary" onclick="CVH_APP.openApprovalModal('${a.id}')">Review &amp; Decide</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><span class="card-title">Approval History &amp; Resubmission Log</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Time</th><th>Record</th><th>Step</th><th>Decision</th><th>Remarks</th></tr></thead>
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

window.CVH_VIEWS.renderEnquiries = function (state) {
  const role = CVH_APP.getCurrentRole();
  const perms = role.permissions.enquiries || { view: false, add: false, edit: false };
  const tab = state.enqTab || "enquiries";

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Enquiry &amp; Quotation Management</h1>
          <span class="badge badge-blue">Module 3</span>
        </div>
        <p class="page-desc">Capture enquiries &amp; customer designs, check Existing vs New Item, prepare versioned quotes with Net 60 &amp; Early-Pay terms, obtain COO approval, and convert to Orders.</p>
      </div>
      <div class="page-actions">
        ${perms.add ? `<button class="btn btn-primary" onclick="CVH_APP.openNewEnquiryModal()">+ Record New Enquiry</button>` : ""}
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "enquiries" ? "active" : ""}" onclick="CVH_APP.setEnqTab('enquiries')">Customer Enquiries (${CVH_DATA.enquiries.length})</button>
      <button class="tab-btn ${tab === "quotations" ? "active" : ""}" onclick="CVH_APP.setEnqTab('quotations')">Quotations &amp; Versions (${CVH_DATA.quotations.length})</button>
    </div>

    ${tab === "enquiries" ? `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Enquiry ID</th><th>Date &amp; Channel</th><th>Customer &amp; Salesguy</th><th>Item &amp; Product Check</th><th>Order Type</th><th>Files</th><th>Action</th></tr></thead>
            <tbody>
              ${CVH_DATA.enquiries.map(e => `
                <tr>
                  <td class="mono"><strong>${e.id}</strong></td>
                  <td>${e.date}<br><span class="badge small">${e.channel}</span></td>
                  <td>
                    <button class="link-btn" onclick="CVH_APP.open360('customer', '${e.customerId}')">${e.customerName}</button><br>
                    <span class="small muted">Rep: <button class="link-btn" onclick="CVH_APP.open360('salesrep', '${e.salesRepId}')">${e.salesRepName}</button></span>
                  </td>
                  <td>
                    ${e.itemSummary}<br>
                    ${e.isNewItem ? `<span class="badge badge-warn">New Item &rarr; Module 4</span>` : `<span class="badge badge-success">Existing Item</span>`}
                  </td>
                  <td><span class="badge badge-dark">${e.orderType}</span></td>
                  <td class="small mono">${e.attachment}<br>${e.designFile}</td>
                  <td>
                    ${e.isNewItem
                      ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openSourcingForEnquiry('${e.id}')">All-Supplier Quotes &amp; Costing &rarr;</button>`
                      : `<button class="btn btn-sm btn-primary" onclick="CVH_APP.createQuoteFromEnquiry('${e.id}')">Prepare / View Quote</button>`}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      ${!role.canSeeCostMargin ? `<div class="banner banner-info"><div><strong>RBAC Costing Protection:</strong> As <strong>${role.name}</strong>, Manufacturer Price, CVH Cost, and Margin % are hidden.</div></div>` : ""}
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Quotation #</th>
                <th>Customer &amp; Rep</th>
                <th>Item &amp; Type</th>
                ${role.canSeeCostMargin ? `<th>Costing &amp; Margin</th>` : ""}
                <th>Selling Price &amp; Terms</th>
                <th>COO Status</th>
                <th>Customer Decision</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${CVH_DATA.quotations.map(q => `
                <tr>
                  <td class="mono"><strong>${q.id}</strong> <span class="badge">${q.version}</span><br><span class="small muted">Valid: ${q.validity}</span></td>
                  <td>
                    <button class="link-btn" onclick="CVH_APP.open360('customer', '${q.customerId}')">${q.customerName}</button><br>
                    <span class="small muted">Rep: <button class="link-btn" onclick="CVH_APP.open360('salesrep', '${q.salesRepId}')">${q.salesRepName}</button></span>
                  </td>
                  <td>${q.item} (${q.qty.toLocaleString()})<br><span class="badge badge-dark">${q.orderType}</span></td>
                  ${role.canSeeCostMargin ? `<td class="mono small">Mfg: $${q.mfgUnitPrice.toFixed(2)}<br>Cost: $${q.cvhUnitCost.toFixed(2)}<br>Margin: <strong>${q.marginPct}%</strong></td>` : ""}
                  <td class="mono"><strong>$${q.sellingUnitPrice.toFixed(2)}</strong> ($${q.totalSelling.toLocaleString()})<br><span class="small muted" style="font-family:var(--font-sans);">${q.terms}</span></td>
                  <td>
                    <span class="badge ${q.cooStatus === "Approved" ? "badge-success" : q.cooStatus === "Edit Required" ? "badge-danger" : "badge-warn"}">${q.cooStatus}${q.locked ? " (Locked)" : ""}</span>
                    ${q.cooRemarks ? `<div class="small muted mt-8" style="max-width:200px;">"${q.cooRemarks}"</div>` : ""}
                  </td>
                  <td><span class="badge ${q.customerDecision === "Approved" ? "badge-success" : "badge-info"}">${q.customerDecision}</span></td>
                  <td>
                    <div class="flex-gap">
                      <button class="btn btn-sm" onclick="CVH_APP.openPrintableDoc('quotation', '${q.id}')">Print</button>
                      ${q.cooStatus === "Edit Required" && perms.edit ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.resubmitRejectedQuote('${q.id}')">Edit &amp; Resubmit</button>` : ""}
                      ${q.cooStatus === "Approved" && !q.sentToCustomer ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.sendQuoteEmail('${q.id}')">Email Customer</button>` : ""}
                      ${q.cooStatus === "Approved" && q.sentToCustomer && q.customerDecision !== "Approved" ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.markQuoteCustomerApproved('${q.id}')">Mark Customer Approved</button>` : ""}
                      ${q.cooStatus === "Approved" && q.customerDecision === "Approved" && !q.convertedOrderId ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openCreateOrderModal('${q.id}')">Convert to Order</button>` : ""}
                      ${q.convertedOrderId ? `<button class="btn btn-sm" onclick="CVH_APP.open360('order', '${q.convertedOrderId}')">Open ${q.convertedOrderId}</button>` : ""}
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;
};

window.CVH_VIEWS.renderCosting = function (state) {
  const role = CVH_APP.getCurrentRole();
  if (!role.canSeeCostMargin && role.id !== "main_admin") {
    return `<div class="banner banner-danger"><div><strong>Access Restricted (Module 1D &amp; 4D):</strong> Role <strong>${role.name}</strong> cannot access manufacturer pricing, CVH costing, or margin rules.</div></div>`;
  }
  const activeEnqId = state.activeSourcingEnqId || (CVH_DATA.newItemSourcing[0] && CVH_DATA.newItemSourcing[0].enquiryId);
  const item = CVH_DATA.newItemSourcing.find(s => s.enquiryId === activeEnqId) || CVH_DATA.newItemSourcing[0];
  const cs = item.costingSheet;
  const linkedQuote = CVH_DATA.quotations.find(q => q.enquiryId === item.enquiryId);
  const linkedOrder = linkedQuote && linkedQuote.convertedOrderId ? CVH_DATA.orders.find(o => o.id === linkedQuote.convertedOrderId) : null;
  const activeSuppliersCount = CVH_DATA.suppliers.filter(s => s.status === "Active").length;

  const flowStep = linkedOrder
    ? (linkedOrder.status === "Delivered" || linkedOrder.status === "Closed" ? 6 : 5)
    : (linkedQuote ? 4 : (item.selectedSupplierId ? 3 : 2));

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Supplier Quotations, Selection &amp; Multi-Currency Costing</h1>
          <span class="badge badge-blue">Module 4</span>
        </div>
        <p class="page-desc">Enquiry arrives &rarr; Request &amp; collect quotations from ALL active suppliers (India, Pakistan, China) &rarr; COO confirms supplier &rarr; Multi-currency Costing (INR/PKR/CNY &rarr; USD) &rarr; Customer Quote &rarr; Supplier PO &rarr; Order &rarr; Final QC &rarr; Delivery.</p>
      </div>
      <div class="page-actions">
        <select class="select" style="width:auto;" onchange="CVH_APP.openSourcingForEnquiry(this.value)">
          ${CVH_DATA.enquiries.map(e => `<option value="${e.id}" ${e.id === item.enquiryId ? "selected" : ""}>Enquiry: ${e.id} (${e.customerName})</option>`).join("")}
        </select>
        <button class="btn btn-primary" onclick="CVH_APP.requestQuotesAllSuppliers('${item.enquiryId}')">Send Quote Request to All ${activeSuppliersCount} Suppliers</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">End-to-End Business Flow Tracker — ${item.enquiryId}: ${item.itemName} (${item.qty.toLocaleString()} pcs, ${item.orderType})</span>
        <span class="badge ${item.sentToAllSuppliers ? "badge-success" : "badge-warn"}">${item.sentToAllSuppliers ? "Sent to All Active Suppliers" : "Ready to Send to Suppliers"}</span>
      </div>
      <div class="stepper" style="margin-bottom:4px;">
        <span class="step-node done">1. Enquiry (${item.enquiryId})</span>
        <span class="step-node ${flowStep >= 2 ? "done" : "current"}">2. All-Supplier Quotations (${item.manufacturerQuotes.length}/${activeSuppliersCount})</span>
        <span class="step-node ${flowStep > 3 ? "done" : flowStep === 3 ? "current" : ""}">3. COO Supplier &amp; FX Costing</span>
        <span class="step-node ${flowStep > 4 ? "done" : flowStep === 4 ? "current" : ""}">4. Customer Quote (${linkedQuote ? linkedQuote.id : "Pending"})</span>
        <span class="step-node ${flowStep > 5 ? "done" : flowStep === 5 ? "current" : ""}">5. Supplier PO &rarr; Order &rarr; Final QC</span>
        <span class="step-node ${flowStep >= 6 ? "done" : ""}">6. Delivered to Customer</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">4A &amp; 4B. Quotations from All Suppliers (<button class="link-btn" onclick="CVH_APP.open360('customer', '${item.customerId}')">${item.customerName}</button>)</span>
        <div class="flex-gap">
          <span class="badge ${item.cooSupplierStatus === "Confirmed by COO" ? "badge-success" : "badge-warn"}">${item.cooSupplierStatus}</span>
          <button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordSupplierQuoteModal('${item.enquiryId}')">+ Record Supplier Quotation</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Manufacturer &amp; Country</th><th>Local Price &amp; FX Rate</th><th>Converted USD</th><th>Lead Time &amp; Terms</th><th>QC History</th><th>Status &amp; COO Selection</th></tr></thead>
          <tbody>
            ${item.manufacturerQuotes.length ? item.manufacturerQuotes.map(mq => {
              const supObj = CVH_DATA.suppliers.find(s => s.id === mq.supplierId);
              const isSelected = item.selectedSupplierId === mq.supplierId;
              return `
                <tr>
                  <td>
                    <button class="link-btn" onclick="CVH_APP.open360('supplier', '${mq.supplierId}')"><strong>${mq.supplier}</strong></button><br>
                    <span class="small muted">File: <code>${mq.file}</code></span>
                  </td>
                  <td class="mono">${mq.currency} ${mq.localPrice}<br><span class="small muted">1 USD = ${mq.fxRate} ${mq.currency}</span></td>
                  <td class="mono"><strong>$${mq.priceUsd.toFixed(2)} USD</strong></td>
                  <td class="small">${mq.leadDays} days &bull; ${mq.terms}<br><span class="muted">Valid: ${mq.validity}</span></td>
                  <td><span class="badge badge-success">${supObj ? supObj.qcPassRate : "95%"} QC</span></td>
                  <td>
                    ${isSelected
                      ? `<span class="badge badge-success">COO Confirmed Supplier</span>`
                      : `<button class="btn btn-sm btn-primary" onclick="CVH_APP.selectSupplierForItem('${item.enquiryId}', '${mq.supplierId}')">Select &amp; Confirm (COO)</button>`}
                  </td>
                </tr>
              `;
            }).join("") : `<tr><td colspan="6" class="muted">No supplier quotes recorded yet. Click "Send Quote Request to All Suppliers" or "+ Record Supplier Quotation".</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">4C &amp; 4D. Multi-Currency Costing &amp; Margin Engine (Live FX Conversion)</span>
        <span class="badge badge-blue">Currency: ${cs.localCurrency} (1 USD = ${cs.exchangeRate} ${cs.localCurrency})</span>
      </div>
      <div class="grid-4">
        <div class="form-group">
          <label class="form-label">Origin Currency</label>
          <select id="cs-curr" class="select" onchange="CVH_APP.onCostingCurrencyChange()">
            <option value="INR" ${cs.localCurrency === "INR" ? "selected" : ""}>INR — India</option>
            <option value="PKR" ${cs.localCurrency === "PKR" ? "selected" : ""}>PKR — Pakistan</option>
            <option value="CNY" ${cs.localCurrency === "CNY" ? "selected" : ""}>CNY — China</option>
            <option value="USD" ${cs.localCurrency === "USD" ? "selected" : ""}>USD — US Dollar</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Exchange Rate (1 USD = Local)</label>
          <input id="cs-fx" class="input mono" type="number" step="0.01" value="${cs.exchangeRate}" oninput="CVH_APP.recalcCosting(true)" />
        </div>
        <div class="form-group">
          <label class="form-label">Mfg Price in Local Currency</label>
          <input id="cs-local-mfg" class="input mono" type="number" step="0.01" value="${cs.localMfgPrice}" oninput="CVH_APP.recalcCosting(true)" />
        </div>
        <div class="form-group">
          <label class="form-label">Converted Mfg Price (USD)</label>
          <input id="cs-mfg" class="input mono" type="number" step="0.01" value="${cs.mfgPriceUsd.toFixed(2)}" oninput="CVH_APP.recalcCosting(false)" />
        </div>
        <div class="form-group"><label class="form-label">Ocean Freight / Unit (USD)</label><input id="cs-freight" class="input mono" type="number" step="0.01" value="${cs.oceanFreightUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
        <div class="form-group"><label class="form-label">Customs Duty / Unit (USD)</label><input id="cs-duty" class="input mono" type="number" step="0.01" value="${cs.customsDutyUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
        <div class="form-group"><label class="form-label">Port Clearance / Unit (USD)</label><input id="cs-clear" class="input mono" type="number" step="0.01" value="${cs.portClearanceUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
        <div class="form-group"><label class="form-label">US Trucking (Direct WH Only)</label><input id="cs-truck" class="input mono" type="number" step="0.01" value="${cs.usTruckingUsd}" oninput="CVH_APP.recalcCosting(false)" /></div>
      </div>

      <div class="grid-2" style="align-items:end;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">CVH Margin % (Default ${cs.defaultMarginPct}% — Override Allowed)</label>
          <input id="cs-margin" class="input mono" type="number" step="0.1" value="${cs.appliedMarginPct}" oninput="CVH_APP.recalcCosting(false)" />
        </div>
        <div class="banner banner-info" style="margin-bottom:0;">
          <div>
            <div>Total CVH Cost: <strong id="cs-total-cost" class="mono">$${cs.totalCvhCostUsd.toFixed(2)}</strong>/pc</div>
            <div>Selling Price: <strong id="cs-selling" class="mono" style="font-size:15px;">$${cs.sellingPriceUsd.toFixed(2)}</strong>/pc (Total: <span id="cs-total-order" class="mono">$${Math.round(cs.sellingPriceUsd * item.qty).toLocaleString()}</span>)</div>
          </div>
          <button class="btn btn-primary" onclick="CVH_APP.applyCostingToQuote('${item.enquiryId}')">Generate / Update Customer Quote &amp; Submit to COO</button>
        </div>
      </div>
    </div>
  `;
};
