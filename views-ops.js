// ============================================================================
// views-ops.js — Step 4: Orders & POs, Step 5: Production & QC,
// Step 6: Shipping & Port Docs, Step 7: Payments & 60-Day Sales Commissions
// ============================================================================

window.CVH_VIEWS = window.CVH_VIEWS || {};

// ---------- STEP 4: Orders & Supplier POs ----------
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
    ${CVH_VIEWS.renderFlowStrip(4)}
    <div class="page-head">
      <div>
        <h1>Step 4: Orders &amp; Supplier POs</h1>
        <p class="page-desc">Manage Customer Orders and auto-generated Supplier POs across FOB, POE, and Direct Warehouse delivery types.</p>
      </div>
      <div class="page-actions">
        ${role.permissions.orders && role.permissions.orders.add ? `<button class="btn btn-primary" onclick="CVH_APP.openCreateOrderModal()">+ Create Order</button>` : ""}
      </div>
    </div>

    <div class="card">
      <div class="filter-bar">
        <input class="input" style="min-width:240px;" placeholder="Search Order ID, PO, Customer, Supplier..." value="${state.ordSearch || ""}" oninput="CVH_APP.setOrdFilter('search', this.value)" />
        <select class="select" onchange="CVH_APP.setOrdFilter('type', this.value)">
          <option value="ALL">All Order Types</option>
          <option value="FOB" ${fType === "FOB" ? "selected" : ""}>FOB</option>
          <option value="POE" ${fType === "POE" ? "selected" : ""}>POE</option>
          <option value="Direct Warehouse" ${fType === "Direct Warehouse" ? "selected" : ""}>Direct Warehouse</option>
        </select>
        <select class="select" onchange="CVH_APP.setOrdFilter('status', this.value)">
          <option value="ALL">All Statuses</option>
          ${statuses.map(st => `<option value="${st}" ${fStatus === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order &amp; Supplier PO</th>
              <th>Customer</th>
              <th>Supplier</th>
              <th>Order Type</th>
              <th>Order-Wise Commission</th>
              <th>Status</th>
              <th>Total Value</th>
              <th class="right">Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(o => `
              <tr>
                <td><div class="cell-main mono">${o.id}</div><div class="cell-sub mono">${o.supplierPoNo}</div></td>
                <td><div class="cell-main">${o.customerName}</div><div class="cell-sub">${o.orderDate}</div></td>
                <td><div class="cell-main">${o.supplierName}</div><div class="cell-sub">${o.country}</div></td>
                <td><span class="badge badge-dark">${o.orderType}</span></td>
                <td>
                  <div class="cell-main">${o.salesRepName}</div>
                  <div class="cell-sub mono">${o.commissionType === "fixed" ? `$${o.commissionAmount.toLocaleString()} Fixed` : `${o.commissionPct}% ($${o.commissionAmount.toLocaleString()})`}</div>
                </td>
                <td><span class="badge ${o.status === "Delivered" || o.status === "Closed" || o.status === "Approved" ? "badge-success" : o.status === "Pending COO Approval" ? "badge-warn" : "badge-info"}">${o.status}</span></td>
                <td class="mono"><strong>$${o.totalSelling.toLocaleString()}</strong><div class="cell-sub">${o.paymentStatus}</div></td>
                <td class="right">
                  <div class="flex-gap" style="justify-content:flex-end;">
                    <button class="btn btn-sm" onclick="CVH_APP.openPrintableDoc('po', '${o.id}')">Print PO</button>
                    <button class="btn btn-sm btn-primary" onclick="CVH_APP.openOrderDetail('${o.id}')">Open Order</button>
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

// ---------- STEP 5: Production & Quality Control (QC) ----------
window.CVH_VIEWS.renderProductionQc = function (state) {
  const role = CVH_APP.getCurrentRole();
  const isQcInspector = role.id === "qc_inspector";
  const visible = isQcInspector ? CVH_DATA.productions.filter(p => p.assignedInspectorId === "USR-05") : CVH_DATA.productions;
  const selectedId = state.selectedProdId || (visible[0] && visible[0].id);
  const activeProd = visible.find(p => p.id === selectedId) || visible[0];

  return `
    ${CVH_VIEWS.renderFlowStrip(5)}
    <div class="page-head">
      <div>
        <h1>Step 5: Production &amp; Quality Check (QC)</h1>
        <p class="page-desc">Track factory production, assign QC inspectors, upload inspection checklists and photos, and submit Final QC to the COO.</p>
      </div>
      <div class="page-actions">
        <span class="badge ${isQcInspector ? "badge-warn" : "badge-info"}">
          ${isQcInspector ? "Inspector Scope: Assigned Productions Only" : "All Production Lots"}
        </span>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Supplier &amp; Factory</th><th>QC Inspector</th><th>Est. Completion</th><th>Production Status</th><th>COO QC Status</th><th class="right">Action</th></tr></thead>
          <tbody>
            ${visible.map(p => `
              <tr>
                <td><div class="cell-main mono">${p.orderId}</div><div class="cell-sub mono">${p.id}</div></td>
                <td><div class="cell-main">${p.supplierName}</div><div class="cell-sub">${p.location}</div></td>
                <td>${p.assignedInspector}</td>
                <td class="mono">${p.expectedCompletion}</td>
                <td><span class="badge ${p.delayFlag ? "badge-danger" : "badge-info"}">${p.status}</span></td>
                <td><span class="badge ${p.cooQcStatus === "Approved" ? "badge-success" : "badge-warn"}">${p.cooQcStatus}</span></td>
                <td class="right"><button class="btn btn-sm ${activeProd && activeProd.id === p.id ? "btn-primary" : ""}" onclick="CVH_APP.selectProd('${p.id}')">Inspect / Photos</button></td>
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
            <span class="card-title">QC Checklist — ${activeProd.orderId} (${activeProd.inspectionStage})</span>
            <button class="btn btn-sm" onclick="CVH_APP.openAddQcCheckModal('${activeProd.id}')">+ Add Check</button>
          </div>
          <div class="table-wrap mb-12">
            <table>
              <thead><tr><th>Parameter</th><th>Status</th><th>Remarks</th></tr></thead>
              <tbody>
                ${activeProd.checklist.map(c => `<tr><td>${c.param}</td><td><span class="badge ${c.status === "Pass" ? "badge-success" : "badge-warn"}">${c.status}</span></td><td class="small">${c.note}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div class="flex-between">
            ${!isQcInspector ? `<button class="btn btn-sm" onclick="CVH_APP.reassignQc('${activeProd.id}')">Assign Imran Khan</button>` : `<span></span>`}
            <button class="btn btn-primary btn-sm" onclick="CVH_APP.submitQcToCoo('${activeProd.id}')">Submit Final QC to COO</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">QC Inspection Photos (${activeProd.images.length})</span>
            <button class="btn btn-sm" onclick="CVH_APP.addQcPhoto('${activeProd.id}')">+ Add Photo</button>
          </div>
          <div class="grid-2">
            ${activeProd.images.map((img, i) => `
              <div class="photo-card">
                <div class="photo-thumb">${CVH_ICONS.qcIllustration(img, i)}</div>
                <div class="photo-caption"><span class="mono small">${img}</span><span class="badge badge-success">Saved</span></div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    ` : ""}
  `;
};

// ---------- STEP 6: Shipping, Tracking & Port Clearance Docs ----------
window.CVH_VIEWS.renderShipping = function (state) {
  const tab = state.shipTab || "tracking";
  const fType = state.shpFilterType || "ALL";
  const list = CVH_DATA.shipments.filter(s => fType === "ALL" || s.orderType === fType);
  const selectedId = state.selectedShpId || (list[0] && list[0].id);
  const activeShp = list.find(s => s.id === selectedId) || list[0];

  const clrOrderId = state.clrOrderId || (CVH_DATA.clearanceRecords[0] && CVH_DATA.clearanceRecords[0].orderId);
  const activeClr = CVH_DATA.clearanceRecords.find(c => c.orderId === clrOrderId) || CVH_DATA.clearanceRecords[0];

  return `
    ${CVH_VIEWS.renderFlowStrip(6)}
    <div class="page-head">
      <div>
        <h1>Step 6: Shipping, Tracking &amp; Port Documents</h1>
        <p class="page-desc">Manage FOB origin handover, POE US port pickup, or Direct Warehouse CVH delivery along with all clearance documents.</p>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "tracking" ? "active" : ""}" onclick="CVH_APP.setShipTab('tracking')">Shipments &amp; Delivery (${CVH_DATA.shipments.length})</button>
      <button class="tab-btn ${tab === "clearance" ? "active" : ""}" onclick="CVH_APP.setShipTab('clearance')">Port Clearance &amp; Docs (${CVH_DATA.clearanceRecords.length})</button>
    </div>

    ${tab === "tracking" ? `
      <div class="card">
        <div class="filter-bar">
          <select class="select" onchange="CVH_APP.setShpType(this.value)">
            <option value="ALL">All Delivery Types</option>
            <option value="FOB" ${fType === "FOB" ? "selected" : ""}>FOB (Origin Port Handover)</option>
            <option value="POE" ${fType === "POE" ? "selected" : ""}>POE (US Port Customer Pickup)</option>
            <option value="Direct Warehouse" ${fType === "Direct Warehouse" ? "selected" : ""}>Direct Warehouse (CVH Trucking)</option>
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order &amp; Shipment</th><th>Type</th><th>Customer</th><th>Route &amp; Carrier</th><th>Current Location &amp; ETA</th><th>Status</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${list.map(s => `
                <tr>
                  <td><div class="cell-main mono">${s.orderId}</div><div class="cell-sub mono">${s.id}</div></td>
                  <td><span class="badge badge-dark">${s.orderType}</span></td>
                  <td>${s.customerName}</td>
                  <td><div class="cell-main">${s.originPort} &rarr; ${s.destinationPort}</div><div class="cell-sub">${s.carrier}</div></td>
                  <td><div class="cell-main">${s.currentLocation}</div><div class="cell-sub mono">ETA: ${s.expectedArrivalUs}</div></td>
                  <td><span class="badge ${s.status.includes("Delivered") ? "badge-success" : "badge-info"}">${s.status}</span></td>
                  <td class="right"><button class="btn btn-sm ${activeShp && activeShp.id === s.id ? "btn-primary" : ""}" onclick="CVH_APP.selectShp('${s.id}')">Track</button></td>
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
              <span class="card-title">Tracking Updates — ${activeShp.orderId}</span>
              <button class="btn btn-sm" onclick="CVH_APP.openAddTrackingModal('${activeShp.id}')">+ Add Update</button>
            </div>
            <div class="timeline">
              ${activeShp.timeline.map(t => `<div class="timeline-item"><div class="small"><strong>${t.date}</strong> — ${t.location}</div><div class="small muted">${t.note}</div></div>`).join("")}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Delivery &amp; Proof of Delivery (${activeShp.orderType})</span>
              <button class="btn btn-sm" onclick="CVH_APP.notifyCustomerArrival('${activeShp.id}')">Notify Customer</button>
            </div>
            <div class="form-group"><label class="form-label">Trucking / Collection</label><input class="input" readonly value="${activeShp.truckingInfo.provider}" /></div>
            <div class="grid-2">
              <div class="form-group"><label class="form-label">Pickup / Handover</label><input class="input" readonly value="${activeShp.truckingInfo.pickupDate}" /></div>
              <div class="form-group"><label class="form-label">Delivery Date</label><input class="input" readonly value="${activeShp.truckingInfo.deliveryDate}" /></div>
            </div>
            <div class="banner" style="margin-bottom:0;">
              <div><strong>POD / Receipt:</strong> ${activeShp.truckingInfo.podStatus}</div>
              <button class="btn btn-sm btn-primary" onclick="CVH_APP.recordPod('${activeShp.id}')">Mark Delivered (POD)</button>
            </div>
          </div>
        </div>
      ` : ""}
    ` : `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Type</th><th>Customer</th><th>Docs Ready</th><th>Clearance Status</th><th>Charges</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${CVH_DATA.clearanceRecords.map(c => {
                const ready = c.requiredDocs.filter(d => d.status !== "Pending").length;
                return `
                  <tr>
                    <td class="mono"><strong>${c.orderId}</strong></td>
                    <td><span class="badge badge-dark">${c.orderType}</span></td>
                    <td>${c.customerName}</td>
                    <td><span class="badge ${ready === c.requiredDocs.length ? "badge-success" : "badge-warn"}">${ready} / ${c.requiredDocs.length}</span></td>
                    <td>${c.clearanceStatus}</td>
                    <td class="mono">${c.clearanceCharges}</td>
                    <td class="right"><button class="btn btn-sm ${activeClr && activeClr.orderId === c.orderId ? "btn-primary" : ""}" onclick="CVH_APP.selectClr('${c.orderId}')">View Docs</button></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${activeClr ? `
        <div class="card">
          <div class="card-header">
            <span class="card-title">Document Checklist — ${activeClr.orderId} (${activeClr.orderType})</span>
            <button class="btn btn-sm btn-primary" onclick="CVH_APP.shareClearanceDocs('${activeClr.orderId}')">Email Docs to Customer</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Document</th><th>Status</th><th>Version</th><th>File</th><th class="right">Upload</th></tr></thead>
              <tbody>
                ${activeClr.requiredDocs.map((d, idx) => `
                  <tr>
                    <td><strong>${d.type}</strong></td>
                    <td><span class="badge ${d.status === "Shared" ? "badge-success" : d.status === "Received" ? "badge-info" : "badge-danger"}">${d.status === "Pending" ? "Missing" : d.status}</span></td>
                    <td class="mono">${d.version}</td>
                    <td class="mono small">${d.file || "—"}</td>
                    <td class="right"><button class="btn btn-sm" onclick="CVH_APP.uploadOrBumpDoc('${activeClr.orderId}', ${idx})">${d.file ? "New Version" : "Upload"}</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : ""}
    `}
  `;
};

// ---------- STEP 7: Customer Payments & Salesperson Commissions (60-Day Rule) ----------
window.CVH_VIEWS.renderPayments = function (state) {
  const role = CVH_APP.getCurrentRole();
  const tab = state.payTab || "receivables";
  const orders = CVH_DATA.orders;

  const totalSales = orders.reduce((s, o) => s + o.totalSelling, 0);
  const totalPaid = orders.reduce((s, o) => s + o.paidAmount, 0);
  const totalPending = orders.reduce((s, o) => s + o.pendingAmount, 0);
  const totalOverdue = orders.reduce((s, o) => s + o.dueAmount, 0);
  const heldComm = orders.filter(o => o.commissionStatus.startsWith("Held")).reduce((s, o) => s + o.commissionAmount, 0);
  const eligComm = orders.filter(o => o.commissionStatus.startsWith("Eligible")).reduce((s, o) => s + o.commissionAmount, 0);

  return `
    ${CVH_VIEWS.renderFlowStrip(7)}
    <div class="page-head">
      <div>
        <h1>Step 7: Payments &amp; Sales Commissions</h1>
        <p class="page-desc">Record customer payments with custom Early-Pay Discounts (% or Fixed $), and manage order-wise Salesperson Commissions (60-day maturity rule).</p>
      </div>
      <div class="page-actions">
        ${role.permissions.payments && role.permissions.payments.add ? `<button class="btn btn-primary" onclick="CVH_APP.openRecordPaymentModal()">+ Record Payment</button>` : ""}
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "receivables" ? "active" : ""}" onclick="CVH_APP.setPayTab('receivables')">Customer Payments &amp; Receivables</button>
      <button class="tab-btn ${tab === "commissions" ? "active" : ""}" onclick="CVH_APP.setPayTab('commissions')">Salesperson Commissions (60-Day Rule)</button>
    </div>

    ${tab === "receivables" ? `
      <div class="grid-4 mb-12">
        <div class="kpi-card"><div class="kpi-label">Total Billed</div><div class="kpi-val">$${totalSales.toLocaleString()}</div><div class="kpi-sub">All orders</div></div>
        <div class="kpi-card"><div class="kpi-label">Cash Collected</div><div class="kpi-val" style="color:var(--success-text);">$${totalPaid.toLocaleString()}</div><div class="kpi-sub">After early-pay rebates</div></div>
        <div class="kpi-card"><div class="kpi-label">Pending (Within Terms)</div><div class="kpi-val">$${totalPending.toLocaleString()}</div><div class="kpi-sub">Not yet due</div></div>
        <div class="kpi-card"><div class="kpi-label">Overdue</div><div class="kpi-val" style="color:${totalOverdue > 0 ? "var(--danger-text)" : "inherit"};">$${totalOverdue.toLocaleString()}</div><div class="kpi-sub">Requires follow-up</div></div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order &amp; Due Date</th><th>Customer</th><th>Early-Pay Offer</th><th>Invoice</th><th>Discount Taken</th><th>Paid</th><th>Balance Due</th><th>Status</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${orders.map(o => `
                <tr>
                  <td><div class="cell-main mono">${o.id}</div><div class="cell-sub mono">Due: ${o.dueDate}</div></td>
                  <td>${o.customerName}</td>
                  <td><span class="badge badge-purple">${CVH_APP.formatEarlyPayOffer(o)}</span></td>
                  <td class="mono">$${o.totalSelling.toLocaleString()}</td>
                  <td class="mono">${o.earlyPayDiscountTaken > 0 ? `-$${o.earlyPayDiscountTaken.toLocaleString()}` : "$0"}</td>
                  <td class="mono">$${o.paidAmount.toLocaleString()}</td>
                  <td class="mono">$${(o.pendingAmount + o.dueAmount).toLocaleString()}</td>
                  <td><span class="badge ${o.paymentStatus === "Paid" ? "badge-success" : o.paymentStatus === "Partially Paid" ? "badge-warn" : "badge-danger"}">${o.paymentStatus}</span></td>
                  <td class="right">
                    <div class="flex-gap" style="justify-content:flex-end;">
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
    ` : `
      <div class="banner banner-info">
        <div><strong>60-Day Commission Release Rule:</strong> Even when a customer pays early taking an Early-Pay Discount, the salesperson's commission stays <strong>Held</strong> until the 60-day term date passes.</div>
        <div class="flex-gap">
          <button class="btn btn-sm" onclick="CVH_APP.advanceSystemDate(35)">Simulate +35 Days</button>
          <button class="btn btn-sm" onclick="CVH_APP.resetSystemDate()">Reset Date</button>
        </div>
      </div>

      <div class="grid-3 mb-12">
        <div class="kpi-card"><div class="kpi-label">Held in 60-Day Escrow</div><div class="kpi-val" style="color:var(--warn-text);">$${heldComm.toLocaleString()}</div><div class="kpi-sub">Early-paid; waiting for Day 60</div></div>
        <div class="kpi-card"><div class="kpi-label">Eligible for Payout</div><div class="kpi-val" style="color:var(--success-text);">$${eligComm.toLocaleString()}</div><div class="kpi-sub">60 days passed &amp; customer paid</div></div>
        <div class="kpi-card"><div class="kpi-label">System Date</div><div class="kpi-val mono" style="font-size:18px;">${CVH_DATA.systemDate}</div><div class="kpi-sub">Used for 60-day maturity check</div></div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Salesperson</th><th>Customer Payment</th><th>Order-Wise Commission</th><th>60-Day Unlock Date</th><th>Status</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${orders.map(o => {
                const daysLeft = CVH_APP.daysBetween(CVH_DATA.systemDate, o.commissionUnlockDate);
                return `
                  <tr>
                    <td><div class="cell-main mono">${o.id}</div><div class="cell-sub">${o.orderDate}</div></td>
                    <td>${o.salesRepName}</td>
                    <td><span class="badge ${o.paymentStatus === "Paid" ? "badge-success" : "badge-warn"}">${o.paymentStatus}</span>${o.paidEarly ? ` <span class="badge badge-purple">Early (-$${o.earlyPayDiscountTaken})</span>` : ""}</td>
                    <td class="mono"><strong>$${o.commissionAmount.toLocaleString()}</strong> <span class="small muted">(${o.commissionType === "fixed" ? "Fixed" : o.commissionPct + "%"})</span></td>
                    <td class="mono">${o.commissionUnlockDate}<div class="cell-sub">${daysLeft > 0 ? `${daysLeft} days left` : "Matured"}</div></td>
                    <td><span class="badge ${o.commissionStatus.startsWith("Eligible") || o.commissionStatus === "Paid Out" ? "badge-success" : o.commissionStatus.startsWith("Held") ? "badge-warn" : "badge-danger"}">${o.commissionStatus}</span></td>
                    <td class="right">
                      <div class="flex-gap" style="justify-content:flex-end;">
                        <button class="btn btn-sm" onclick="CVH_APP.openEditCommissionModal('${o.id}')">Edit</button>
                        ${o.commissionStatus.startsWith("Eligible")
                          ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.releaseCommission('${o.id}')">Release</button>`
                          : o.commissionStatus === "Paid Out"
                            ? `<span class="small muted">Paid</span>`
                            : `<button class="btn btn-sm" disabled>Locked</button>`}
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;
};
