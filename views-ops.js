// ============================================================================
// views-ops.js — Orders & POs (M5), Production & QC (M7), Shipping (M8),
// Port Clearance (M9), Payments & Early-Pay Rebates (M10),
// and Salesperson 60-Day Commission Escrow & Release Engine
// ============================================================================

window.CVH_VIEWS = window.CVH_VIEWS || {};

// ---------- MODULE 5: Customer Order & Purchase Order Management ----------
window.CVH_VIEWS.renderOrders = function (state) {
  const role = CVH_APP.getCurrentRole();
  const fType = state.ordFilterType || "ALL";
  const fStatus = state.ordFilterStatus || "ALL";
  const fSearch = (state.ordSearch || "").toLowerCase();
  const statuses = ["Draft", "Pending COO Approval", "Edit Required", "Approved", "In Production", "Under QC", "Shipped", "In Transit", "Arrived", "Delivered", "Closed"];
  const list = CVH_DATA.orders.filter(o =>
    (fType === "ALL" || o.orderType === fType) &&
    (fStatus === "ALL" || o.status === fStatus) &&
    (!fSearch || o.id.toLowerCase().includes(fSearch) || o.customerName.toLowerCase().includes(fSearch) || o.supplierName.toLowerCase().includes(fSearch) || o.supplierPoNo.toLowerCase().includes(fSearch))
  );

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Customer Orders &amp; Supplier PO Management</h1>
          <span class="badge badge-blue">Module 5</span>
        </div>
        <p class="page-desc">360° order management across FOB, POE, and Direct Warehouse orders with auto Supplier POs, Salesguy commissions, and Net 60 + Early-Pay terms.</p>
      </div>
      <div class="page-actions">
        ${role.permissions.orders && role.permissions.orders.add ? `<button class="btn btn-primary" onclick="CVH_APP.openCreateOrderModal()">+ Create Custom Order</button>` : ""}
      </div>
    </div>

    <div class="card">
      <div class="filter-bar">
        <input class="input" style="min-width:220px;" placeholder="Search Order ID, SPO, Customer, Supplier..." value="${state.ordSearch || ""}" oninput="CVH_APP.setOrdFilter('search', this.value)" />
        <select class="select" onchange="CVH_APP.setOrdFilter('type', this.value)">
          <option value="ALL">All Order Types (FOB / POE / Direct Warehouse)</option>
          <option value="FOB" ${fType === "FOB" ? "selected" : ""}>FOB (Origin Port Handover)</option>
          <option value="POE" ${fType === "POE" ? "selected" : ""}>POE (US Port Import — Customer Pickup)</option>
          <option value="Direct Warehouse" ${fType === "Direct Warehouse" ? "selected" : ""}>Direct Warehouse (US Import + CVH Trucking)</option>
        </select>
        <select class="select" onchange="CVH_APP.setOrdFilter('status', this.value)">
          <option value="ALL">All 11 Lifecycle Statuses</option>
          ${statuses.map(st => `<option value="${st}" ${fStatus === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
        <span class="badge">${list.length} Orders</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order &amp; Date</th>
              <th>Customer &amp; Supplier (360°)</th>
              <th>Type &amp; Destination</th>
              <th>Salesguy &amp; 60d Comm</th>
              <th>Status</th>
              <th>Value &amp; Payment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(o => `
              <tr>
                <td>
                  <button class="link-btn mono" onclick="CVH_APP.open360('order', '${o.id}')"><strong>${o.id}</strong></button><br>
                  <span class="small muted">${o.orderDate} &bull; ${o.supplierPoNo}</span>
                </td>
                <td>
                  <button class="link-btn" onclick="CVH_APP.open360('customer', '${o.customerId}')">${o.customerName}</button><br>
                  <span class="small muted"><button class="link-btn" onclick="CVH_APP.open360('supplier', '${o.supplierId}')">${o.supplierName}</button> (${o.country})</span>
                </td>
                <td>
                  <span class="badge badge-dark">${o.orderType}</span>
                  <div class="small muted mt-8" style="max-width:200px;">${o.shippingDest}</div>
                </td>
                <td>
                  <button class="link-btn" onclick="CVH_APP.open360('salesrep', '${o.salesRepId}')">${o.salesRepName}</button><br>
                  <span class="mono small">${o.commissionType === "fixed" ? `$${o.commissionAmount.toLocaleString()} Fixed` : `${o.commissionPct}% ($${o.commissionAmount.toLocaleString()})`}</span><br>
                  <span class="badge small ${o.commissionStatus.startsWith("Eligible") || o.commissionStatus === "Paid Out" ? "badge-success" : "badge-warn"}">${o.commissionStatus.split(" (")[0]}</span>
                </td>
                <td>
                  <span class="badge ${o.status === "Delivered" || o.status === "Closed" || o.status === "Approved" ? "badge-success" : o.status === "Pending COO Approval" ? "badge-warn" : "badge-info"}">${o.status}</span>
                </td>
                <td class="mono">
                  <strong>$${o.totalSelling.toLocaleString()}</strong>
                  ${role.canSeeCostMargin ? `<br><span class="small muted">Cost: $${o.totalCvhCost.toLocaleString()}</span>` : ""}
                  <br><span class="badge small ${o.paymentStatus === "Paid" ? "badge-success" : "badge-warn"}">${o.paymentStatus}${o.paidEarly ? ` (-$${o.earlyPayDiscountTaken})` : ""}</span>
                </td>
                <td>
                  <div class="flex-gap">
                    <button class="btn btn-sm btn-primary" onclick="CVH_APP.open360('order', '${o.id}')">Order 360°</button>
                    <button class="btn btn-sm" onclick="CVH_APP.openPrintableDoc('po', '${o.id}')">Print PO</button>
                    ${CVH_APP.renderOrderNextBtn(o)}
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

// ---------- MODULE 7: Production Tracking & QC Management ----------
window.CVH_VIEWS.renderProductionQc = function (state) {
  const role = CVH_APP.getCurrentRole();
  const isQcInspector = role.id === "qc_inspector";
  const visibleProductions = isQcInspector ? CVH_DATA.productions.filter(p => p.assignedInspectorId === "USR-05") : CVH_DATA.productions;
  const selectedId = state.selectedProdId || (visibleProductions[0] && visibleProductions[0].id);
  const activeProd = visibleProductions.find(p => p.id === selectedId) || visibleProductions[0];

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Production Tracking &amp; QC Management</h1>
          <span class="badge badge-blue">Module 7</span>
        </div>
        <p class="page-desc">Follow manufacturing at India, Pakistan &amp; China sites, assign QC inspectors production-wise, record checklists &amp; photos, and submit QC reports to COO.</p>
      </div>
      <div class="page-actions">
        <span class="badge ${isQcInspector ? "badge-warn" : "badge-info"}">
          ${isQcInspector ? "Record Scope: Only Imran Khan's Assigned Productions" : "All Production Sites Visible"}
        </span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Production Sites &amp; Inspector Assignments</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Production / Order</th><th>Supplier &amp; Site</th><th>Assigned QC Inspector</th><th>Completion</th><th>Status</th><th>COO QC Decision</th><th>Action</th></tr></thead>
          <tbody>
            ${visibleProductions.map(p => `
              <tr>
                <td><strong class="mono">${p.id}</strong><br><button class="link-btn mono small" onclick="CVH_APP.open360('order', '${p.orderId}')">${p.orderId}</button></td>
                <td><button class="link-btn" onclick="CVH_APP.open360('supplier', '${p.supplierId}')">${p.supplierName}</button><br><span class="small muted">${p.location}</span></td>
                <td>
                  <strong>${p.assignedInspector}</strong>
                  ${!isQcInspector ? `<br><button class="btn btn-sm mt-8" onclick="CVH_APP.reassignQc('${p.id}')">Reassign QC</button>` : ""}
                </td>
                <td class="mono">${p.expectedCompletion}</td>
                <td><span class="badge ${p.delayFlag ? "badge-danger" : "badge-info"}">${p.status}</span></td>
                <td><span class="badge ${p.cooQcStatus === "Approved" ? "badge-success" : "badge-warn"}">${p.cooQcStatus}</span></td>
                <td><button class="btn btn-sm ${activeProd && activeProd.id === p.id ? "btn-primary" : ""}" onclick="CVH_APP.selectProd('${p.id}')">Inspect / Photos</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>

    ${activeProd ? `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Inspection Checklist — ${activeProd.orderId} (${activeProd.inspectionStage})</span>
            <button class="btn btn-sm" onclick="CVH_APP.openAddQcCheckModal('${activeProd.id}')">+ Add Parameter</button>
          </div>
          <div class="table-wrap mb-12">
            <table>
              <thead><tr><th>Checklist Parameter</th><th>Result</th><th>Inspector Findings</th></tr></thead>
              <tbody>
                ${activeProd.checklist.map(c => `<tr><td>${c.param}</td><td><span class="badge ${c.status === "Pass" ? "badge-success" : "badge-warn"}">${c.status}</span></td><td class="small">${c.note}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div class="flex-between">
            <span class="small muted">Result: <strong>${activeProd.qcResult}</strong></span>
            <button class="btn btn-primary btn-sm" onclick="CVH_APP.submitQcToCoo('${activeProd.id}')">Submit QC Report w/ Photos to COO</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">Inspection Photos &amp; S3 Documents (${activeProd.images.length})</span>
            <button class="btn btn-sm" onclick="CVH_APP.addQcPhoto('${activeProd.id}')">+ Add QC Photo</button>
          </div>
          <div class="grid-2">
            ${activeProd.images.map((img, i) => `
              <div class="photo-card">
                <div class="photo-thumb">${CVH_ICONS.qcIllustration(img, i)}</div>
                <div class="photo-caption"><span class="mono small">${img}</span><span class="badge badge-success small">S3 Stored</span></div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    ` : ""}
  `;
};

// ---------- MODULE 8: Shipping, Import Tracking & Delivery Management ----------
window.CVH_VIEWS.renderShipping = function (state) {
  const fType = state.shpFilterType || "ALL";
  const list = CVH_DATA.shipments.filter(s => fType === "ALL" || s.orderType === fType);
  const selectedId = state.selectedShpId || (list[0] && list[0].id);
  const activeShp = list.find(s => s.id === selectedId) || list[0];

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Shipping, Import Tracking &amp; Delivery</h1>
          <span class="badge badge-blue">Module 8</span>
        </div>
        <p class="page-desc">Order-type driven logistics (FOB origin handover, POE US arrival &amp; customer pickup, Direct Warehouse CVH trucking &amp; POD) with dated tracking updates.</p>
      </div>
      <div class="page-actions">
        <select class="select" style="width:auto;" onchange="CVH_APP.setShpType(this.value)">
          <option value="ALL">All Order Types</option>
          <option value="FOB" ${fType === "FOB" ? "selected" : ""}>FOB Orders</option>
          <option value="POE" ${fType === "POE" ? "selected" : ""}>POE Orders</option>
          <option value="Direct Warehouse" ${fType === "Direct Warehouse" ? "selected" : ""}>Direct Warehouse</option>
        </select>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Shipment / Order</th><th>Type</th><th>Customer</th><th>Carrier &amp; Ref</th><th>Route &amp; US ETA</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map(s => `
              <tr>
                <td><strong class="mono">${s.id}</strong><br><button class="link-btn mono small" onclick="CVH_APP.open360('order', '${s.orderId}')">${s.orderId}</button></td>
                <td><span class="badge badge-dark">${s.orderType}</span></td>
                <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${s.customerId}')">${s.customerName}</button></td>
                <td class="small"><strong>${s.carrier}</strong><br><span class="mono muted">${s.shipmentRef}</span></td>
                <td class="small">${s.originPort} &rarr; <strong>${s.destinationPort}</strong><br><span class="mono">ETA: ${s.expectedArrivalUs}</span> ${s.etaChangedAlert ? `<span class="badge badge-warn small">ETA Shifted</span>` : ""}</td>
                <td><span class="badge ${s.status.includes("Delivered") ? "badge-success" : "badge-info"}">${s.status}</span></td>
                <td><button class="btn btn-sm ${activeShp && activeShp.id === s.id ? "btn-primary" : ""}" onclick="CVH_APP.selectShp('${s.id}')">Track &amp; Delivery</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>

    ${activeShp ? `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Tracking Timeline — ${activeShp.id}</span>
            <button class="btn btn-sm" onclick="CVH_APP.openAddTrackingModal('${activeShp.id}')">+ Add Tracking Update</button>
          </div>
          <div class="small muted mb-12">Order Placed: <span class="mono">${activeShp.orderPlacedDate}</span> &bull; Current: <strong>${activeShp.currentLocation}</strong></div>
          <div class="timeline">
            ${activeShp.timeline.map(t => `<div class="timeline-item"><div class="small"><strong>${t.date}</strong> &mdash; <span class="badge">${t.location}</span></div><div class="small muted mt-8">${t.note}</div></div>`).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">Delivery &amp; Trucking (${activeShp.orderType})</span>
            <button class="btn btn-sm btn-primary" onclick="CVH_APP.notifyCustomerArrival('${activeShp.id}')">Notify Customer Arrival</button>
          </div>
          <div class="form-group"><label class="form-label">Trucking / Collection Mode</label><input class="input" readonly value="${activeShp.truckingInfo.provider}" /></div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Pick-Up / Handover Date</label><input class="input" readonly value="${activeShp.truckingInfo.pickupDate}" /></div>
            <div class="form-group"><label class="form-label">Delivery Date</label><input class="input" readonly value="${activeShp.truckingInfo.deliveryDate}" /></div>
          </div>
          <div class="banner" style="margin-bottom:0;">
            <div><strong>POD / Receipt:</strong> ${activeShp.truckingInfo.podStatus}</div>
            <button class="btn btn-sm" onclick="CVH_APP.recordPod('${activeShp.id}')">Record POD &amp; Mark Delivered</button>
          </div>
        </div>
      </div>
    ` : ""}
  `;
};

// ---------- MODULE 9: Port Clearance & Document Management ----------
window.CVH_VIEWS.renderClearance = function (state) {
  const selectedOrderId = state.clrOrderId || CVH_DATA.clearanceRecords[0].orderId;
  const active = CVH_DATA.clearanceRecords.find(c => c.orderId === selectedOrderId) || CVH_DATA.clearanceRecords[0];
  const missingCount = active.requiredDocs.filter(d => d.status === "Pending").length;

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Port Clearance &amp; Document Management</h1>
          <span class="badge badge-blue">Module 9</span>
        </div>
        <p class="page-desc">Central S3 repository with version history, missing-document checklists by order type, clearance status &amp; charges, and customer email sharing.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" onclick="CVH_APP.shareClearanceDocs('${active.orderId}')">Email Selected Docs to Customer</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Import Shipments &amp; Clearance Status</span>
        <span class="badge ${missingCount > 0 ? "badge-warn" : "badge-success"}">${missingCount} Missing Docs on ${active.orderId}</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Shipment</th><th>Type</th><th>Customer</th><th>Doc Checklist Progress</th><th>Clearance Status</th><th>Charges</th><th>Action</th></tr></thead>
          <tbody>
            ${CVH_DATA.clearanceRecords.map(c => {
              const ready = c.requiredDocs.filter(d => d.status !== "Pending").length;
              const tot = c.requiredDocs.length;
              return `
              <tr>
                <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${c.orderId}')">${c.orderId}</button></td>
                <td class="mono">${c.shipmentId}</td>
                <td><span class="badge badge-dark">${c.orderType}</span></td>
                <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${c.customerId}')">${c.customerName}</button></td>
                <td><span class="badge ${ready === tot ? "badge-success" : "badge-warn"}">${ready}/${tot} Ready</span></td>
                <td><span class="badge badge-info">${c.clearanceStatus}</span></td>
                <td class="mono">${c.clearanceCharges}</td>
                <td><button class="btn btn-sm ${c.orderId === active.orderId ? "btn-primary" : ""}" onclick="CVH_APP.selectClr('${c.orderId}')">Open Checklist</button></td>
              </tr>
            `;}).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><span class="card-title">Document Checklist — ${active.orderId} (${active.orderType})</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Document Type</th><th>Status</th><th>Version</th><th>File (AWS S3)</th><th>Superseded</th><th>Action</th></tr></thead>
          <tbody>
            ${active.requiredDocs.map((d, idx) => `
              <tr>
                <td><strong>${d.type}</strong></td>
                <td><span class="badge ${d.status === "Shared" ? "badge-success" : d.status === "Received" ? "badge-info" : "badge-danger"}">${d.status === "Pending" ? "Missing (Pending)" : d.status}</span></td>
                <td class="mono">${d.version}</td>
                <td class="mono small">${d.file || "—"}</td>
                <td class="small muted">${d.superseded || "None"}</td>
                <td>
                  <button class="btn btn-sm" onclick="CVH_APP.uploadOrBumpDoc('${active.orderId}', ${idx})">${d.file ? "Upload New Ver" : "Upload Document"}</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

// ---------- MODULE 10: Customer Payments, Early-Pay Rebates & Receivables ----------
window.CVH_VIEWS.renderPayments = function () {
  const role = CVH_APP.getCurrentRole();
  const totalSales = CVH_DATA.orders.reduce((s, o) => s + o.totalSelling, 0);
  const totalPaid = CVH_DATA.orders.reduce((s, o) => s + o.paidAmount, 0);
  const totalDisc = CVH_DATA.orders.reduce((s, o) => s + o.earlyPayDiscountTaken, 0);
  const totalPending = CVH_DATA.orders.reduce((s, o) => s + o.pendingAmount, 0);
  const totalOverdue = CVH_DATA.orders.reduce((s, o) => s + o.dueAmount, 0);

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Customer Payments &amp; Receivables</h1>
          <span class="badge badge-blue">Module 10</span>
        </div>
        <p class="page-desc">Manage Net 60 invoices, custom Early-Pay Customer Discounts (% or Fixed $), partial/advance payments, overdue ageing, and linked Salesguy 60-day commission holds.</p>
      </div>
      <div class="page-actions">
        <button class="btn" onclick="CVH_APP.navigate('commissions')">Open Salesguy 60d Commissions &rarr;</button>
        ${role.permissions.payments && role.permissions.payments.add ? `<button class="btn btn-primary" onclick="CVH_APP.openRecordPaymentModal()">+ Record Payment Received</button>` : ""}
      </div>
    </div>

    <div class="grid-5 mb-12">
      <div class="kpi-card"><div class="kpi-label">Total Billed</div><div class="kpi-val">$${totalSales.toLocaleString()}</div><div class="kpi-sub">All active &amp; closed orders</div></div>
      <div class="kpi-card"><div class="kpi-label">Cash Collected</div><div class="kpi-val" style="color:var(--success-text);">$${totalPaid.toLocaleString()}</div><div class="kpi-sub">Net cash received</div></div>
      <div class="kpi-card"><div class="kpi-label">Early-Pay Rebates Given</div><div class="kpi-val" style="color:var(--purple-text);">$${totalDisc.toLocaleString()}</div><div class="kpi-sub">Customer early-pay discounts</div></div>
      <div class="kpi-card"><div class="kpi-label">Pending (Not Due)</div><div class="kpi-val">$${totalPending.toLocaleString()}</div><div class="kpi-sub">Within Net 60 terms</div></div>
      <div class="kpi-card"><div class="kpi-label">Overdue Balance</div><div class="kpi-val" style="color:${totalOverdue > 0 ? "var(--danger-text)" : "inherit"};">$${totalOverdue.toLocaleString()}</div><div class="kpi-sub">Blocks sales commission</div></div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Order Receivables, Early-Pay Terms &amp; Commission Lock Status</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Terms &amp; Early-Pay Offer</th><th>Invoice</th><th>Rebate</th><th>Paid</th><th>Pending / Due</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${CVH_DATA.orders.map(o => `
              <tr>
                <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${o.id}')">${o.id}</button><br><span class="small muted">Due: ${o.dueDate}</span></td>
                <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${o.customerId}')">${o.customerName}</button><br><span class="small muted">Rep: <button class="link-btn" onclick="CVH_APP.open360('salesrep', '${o.salesRepId}')">${o.salesRepName}</button></span></td>
                <td class="small">Net ${o.paymentTermsDays}d<br><span class="badge badge-purple small">${CVH_APP.formatEarlyPayOffer(o)} off by ${o.earlyPayCutoffDate}</span></td>
                <td class="mono">$${o.totalSelling.toLocaleString()}</td>
                <td class="mono">${o.earlyPayDiscountTaken > 0 ? `<span class="badge badge-purple">-$${o.earlyPayDiscountTaken}</span>` : "$0"}</td>
                <td class="mono">$${o.paidAmount.toLocaleString()}</td>
                <td class="mono">$${o.pendingAmount.toLocaleString()} / <strong style="color:${o.dueAmount > 0 ? "var(--danger-text)" : "inherit"};">$${o.dueAmount.toLocaleString()}</strong></td>
                <td><span class="badge ${o.paymentStatus === "Paid" ? "badge-success" : o.paymentStatus === "Partially Paid" ? "badge-warn" : "badge-danger"}">${o.paymentStatus}</span></td>
                <td>
                  <div class="flex-gap">
                    ${o.paymentStatus !== "Paid" && role.permissions.payments && role.permissions.payments.add ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordPaymentModal('${o.id}')">Pay</button>` : ""}
                    <button class="btn btn-sm" onclick="CVH_APP.openPrintableDoc('statement', '${o.customerId}')">Statement</button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><span class="card-title">Payment Receipts &amp; Early-Pay Rebate History</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Receipt ID</th><th>Date</th><th>Customer &amp; Order</th><th>Invoice</th><th>Early-Pay Rebate</th><th>Net Cash Received</th><th>Notes</th></tr></thead>
          <tbody>
            ${CVH_DATA.payments.map(p => `
              <tr>
                <td class="mono">${p.id}</td>
                <td class="mono">${p.date}</td>
                <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${p.customerId}')">${p.customerName}</button> &bull; <button class="link-btn mono" onclick="CVH_APP.open360('order', '${p.orderId}')">${p.orderId}</button></td>
                <td class="mono">$${p.invoiceAmount.toLocaleString()}</td>
                <td class="mono">${p.earlyPayDiscount > 0 ? `<span class="badge badge-purple">-$${p.earlyPayDiscount}</span>` : "$0"}</td>
                <td class="mono"><strong>$${p.amount.toLocaleString()}</strong></td>
                <td class="small">${p.type} (${p.reference})</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

// ---------- DEDICATED ENGINE: Salesperson Commissions & 60-Day Maturity Rule ----------
window.CVH_VIEWS.renderCommissions = function () {
  const orders = CVH_DATA.orders;
  const totalComm = orders.reduce((s, o) => s + o.commissionAmount, 0);
  const heldEarly = orders.filter(o => o.commissionStatus.startsWith("Held")).reduce((s, o) => s + o.commissionAmount, 0);
  const eligible = orders.filter(o => o.commissionStatus.startsWith("Eligible")).reduce((s, o) => s + o.commissionAmount, 0);
  const paidOut = orders.filter(o => o.commissionStatus === "Paid Out").reduce((s, o) => s + o.commissionAmount, 0);

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Salesperson Commissions &amp; 60-Day Maturity Engine</h1>
          <span class="badge badge-purple">Early-Pay &amp; 60-Day Lock Rule</span>
        </div>
        <p class="page-desc">Manage salesguy order commissions. Even when a customer pays early using a custom Early-Pay Discount (% or Fixed $), sales commission remains held in escrow until the full 60-day term matures.</p>
      </div>
      <div class="page-actions">
        <span class="badge badge-blue mono">Simulated Today: ${CVH_DATA.systemDate}</span>
        <button class="btn btn-sm" onclick="CVH_APP.advanceSystemDate(35)">Simulate +35 Days (Unlock Day 60)</button>
        <button class="btn btn-sm" onclick="CVH_APP.resetSystemDate()">Reset Date</button>
      </div>
    </div>

    <div class="grid-4 mb-12">
      <div class="kpi-card"><div class="kpi-label">Total Active Commissions</div><div class="kpi-val">$${totalComm.toLocaleString()}</div><div class="kpi-sub">Across ${orders.length} orders</div></div>
      <div class="kpi-card"><div class="kpi-label">Held in 60-Day Escrow</div><div class="kpi-val" style="color:var(--warn-text);">$${heldEarly.toLocaleString()}</div><div class="kpi-sub">Customer early-paid; awaiting Day 60</div></div>
      <div class="kpi-card"><div class="kpi-label">Eligible for Payout</div><div class="kpi-val" style="color:var(--success-text);">$${eligible.toLocaleString()}</div><div class="kpi-sub">60 days passed &amp; customer paid</div></div>
      <div class="kpi-card"><div class="kpi-label">Disbursed / Paid Out</div><div class="kpi-val">$${paidOut.toLocaleString()}</div><div class="kpi-sub">Completed payouts</div></div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Salespeople Summary (Click for Salesperson 360°)</span>
        <button class="btn btn-sm btn-primary" onclick="CVH_APP.openMasterCreateModal('salesrep')">+ Add Salesperson</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Salesperson</th><th>Commission Rule</th><th>Orders</th><th>Held (Early Paid &lt;60d)</th><th>Eligible (Matured)</th><th>Paid Out</th><th>360° View</th></tr></thead>
          <tbody>
            ${CVH_DATA.salesReps.map(rep => {
              const ro = orders.filter(o => o.salesRepId === rep.id);
              const h = ro.filter(o => o.commissionStatus.startsWith("Held")).reduce((s, o) => s + o.commissionAmount, 0);
              const e = ro.filter(o => o.commissionStatus.startsWith("Eligible")).reduce((s, o) => s + o.commissionAmount, 0);
              const p = ro.filter(o => o.commissionStatus === "Paid Out").reduce((s, o) => s + o.commissionAmount, 0);
              return `
                <tr>
                  <td><button class="link-btn" onclick="CVH_APP.open360('salesrep', '${rep.id}')"><strong>${rep.name}</strong></button><br><span class="small muted">${rep.type}</span></td>
                  <td><span class="badge badge-blue">Order-Wise (% or $)</span></td>
                  <td class="mono">${ro.length}</td>
                  <td class="mono">${h > 0 ? `<span class="badge badge-warn">$${h.toLocaleString()}</span>` : "$0"}</td>
                  <td class="mono">${e > 0 ? `<span class="badge badge-success">$${e.toLocaleString()}</span>` : "$0"}</td>
                  <td class="mono">$${p.toLocaleString()}</td>
                  <td><button class="btn btn-sm" onclick="CVH_APP.open360('salesrep', '${rep.id}')">Open 360° Ledger</button></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Order-by-Order Commission Escrow &amp; 60-Day Release Queue</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order &amp; Date</th>
              <th>Salesperson</th>
              <th>Customer &amp; Payment</th>
              <th>Early-Pay Rebate</th>
              <th>Commission (%)</th>
              <th>60-Day Maturity Date</th>
              <th>Escrow Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => {
              const daysLeft = CVH_APP.daysBetween(CVH_DATA.systemDate, o.commissionUnlockDate);
              return `
                <tr>
                  <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${o.id}')">${o.id}</button><br><span class="small muted">${o.orderDate}</span></td>
                  <td><button class="link-btn" onclick="CVH_APP.open360('salesrep', '${o.salesRepId}')">${o.salesRepName}</button></td>
                  <td>
                    <button class="link-btn" onclick="CVH_APP.open360('customer', '${o.customerId}')">${o.customerName}</button><br>
                    <span class="badge small ${o.paymentStatus === "Paid" ? "badge-success" : "badge-warn"}">${o.paymentStatus}</span>
                  </td>
                  <td class="small">${o.paidEarly ? `<span class="badge badge-purple">${CVH_APP.formatEarlyPayOffer(o)} (-$${o.earlyPayDiscountTaken})</span>` : `<span class="small muted">Offer: ${CVH_APP.formatEarlyPayOffer(o)}</span>`}</td>
                  <td class="mono"><strong>$${o.commissionAmount.toLocaleString()}</strong> <span class="small muted">(${o.commissionType === "fixed" ? "Fixed" : o.commissionPct + "%"})</span></td>
                  <td class="mono">${o.commissionUnlockDate}<br><span class="small muted">${daysLeft > 0 ? `${daysLeft}d left` : "60d Matured"}</span></td>
                  <td><span class="badge ${o.commissionStatus.startsWith("Eligible") || o.commissionStatus === "Paid Out" ? "badge-success" : o.commissionStatus.startsWith("Held") ? "badge-warn" : "badge-danger"}">${o.commissionStatus}</span></td>
                  <td>
                    <div class="flex-gap">
                      <button class="btn btn-sm" onclick="CVH_APP.openEditCommissionModal('${o.id}')">Edit Comm</button>
                      ${o.commissionStatus.startsWith("Eligible")
                        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.releaseCommission('${o.id}')">Release Payout</button>`
                        : o.commissionStatus === "Paid Out"
                          ? `<span class="small muted">Paid</span>`
                          : `<button class="btn btn-sm" disabled>Locked (&lt;60d)</button>`}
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
