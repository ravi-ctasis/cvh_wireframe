// ============================================================================
// views-360.js — Full 360° Interconnected Entity Workspaces
// Customer 360°, Supplier 360°, Product 360°, Order 360°, Salesperson 360°
// ============================================================================

window.CVH_VIEWS_360 = {
  renderHistoryTimeline(events, state, titleLabel) {
    const cat = state.historyCatFilter || "ALL";
    const cats = ["ALL", "Enquiry & Quote", "Approvals & Status", "QC & Photos", "Tracking & Docs", "Payments & Commission"];
    const sorted = [...events]
      .filter(ev => cat === "ALL" || ev.category === cat)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">${titleLabel} (${sorted.length} entries &bull; First &rarr; Last)</span>
          <div class="flex-gap">
            ${cats.map(c => `<button class="btn btn-sm ${cat === c ? "btn-primary" : ""}" onclick="CVH_APP.setHistoryCatFilter('${c}')">${c === "ALL" ? "All History" : c}</button>`).join("")}
          </div>
        </div>
        ${sorted.length ? `
          <div class="timeline">
            ${sorted.map((ev, idx) => `
              <div class="timeline-item">
                <div class="flex-between">
                  <div class="small">
                    <span class="mono muted">#${idx + 1} &bull; ${ev.timestamp}</span> &mdash;
                    <strong>${ev.title}</strong>
                    <span class="badge badge-blue small">${ev.category}</span>
                  </div>
                  <span class="small muted">By: <strong>${ev.actor}</strong></span>
                </div>
                <div class="small muted mt-8">${ev.detail}</div>
                ${ev.files && ev.files.length ? `
                  <div class="flex-gap mt-8">${ev.files.map(f => `<span class="badge mono small">${f}</span>`).join("")}</div>
                ` : ""}
              </div>
            `).join("")}
          </div>
        ` : `<div class="small muted">No history events recorded for this filter yet.</div>`}
      </div>
    `;
  },

  renderCustomer360(customerId, state) {
    const c = CVH_DATA.customers.find(x => x.id === customerId);
    if (!c) return `<div class="banner banner-danger">Customer not found.</div>`;
    const role = CVH_APP.getCurrentRole();
    const canMoney = role.canSeeCostMargin;
    const orders = CVH_DATA.orders.filter(o => o.customerId === c.id);
    const enquiries = CVH_DATA.enquiries.filter(e => e.customerId === c.id);
    const quotes = CVH_DATA.quotations.filter(q => q.customerId === c.id);
    const payments = CVH_DATA.payments.filter(p => p.customerId === c.id);
    const shipments = CVH_DATA.shipments.filter(s => s.customerId === c.id);
    const rep = CVH_DATA.salesReps.find(r => r.id === c.assignedRepId);

    const totalSales = orders.reduce((s, o) => s + o.totalSelling, 0);
    const totalPaid = orders.reduce((s, o) => s + o.paidAmount, 0);
    const totalDisc = orders.reduce((s, o) => s + o.earlyPayDiscountTaken, 0);
    const totalPending = orders.reduce((s, o) => s + o.pendingAmount, 0);
    const totalOverdue = orders.reduce((s, o) => s + o.dueAmount, 0);
    const tab = state.detailTab || "orders";

    return `
      <div class="breadcrumb">
        <button class="link-btn" onclick="CVH_APP.navigate('master-data')">Master Data</button> /
        <span>Customer 360°</span> / <strong>${c.company}</strong>
      </div>

      <div class="hero-360">
        <div class="flex-between">
          <div>
            <div class="page-title-row">
              <h1>${c.company}</h1>
              <span class="badge badge-blue mono">${c.id}</span>
              <span class="badge badge-success">Active US Customer</span>
            </div>
            <div class="small muted mt-8">${c.contacts} &bull; ${c.address}</div>
            <div class="small mt-8">
              <strong>Destination:</strong> ${c.destinationType} &bull;
              <strong>Terms:</strong> <span class="badge">${c.paymentTerms}</span> &bull;
              <strong>Assigned Salesperson:</strong> ${rep ? `<button class="link-btn" onclick="CVH_APP.open360('salesrep', '${rep.id}')">${rep.name}</button>` : "—"}
            </div>
          </div>
          <div class="page-actions">
            <button class="btn" onclick="CVH_APP.openPrintableDoc('statement', '${c.id}')">Statement of Account</button>
            <button class="btn btn-primary" onclick="CVH_APP.openNewEnquiryModal('${c.id}')">+ New Enquiry for Customer</button>
          </div>
        </div>
      </div>

      <div class="grid-5 mb-12">
        <div class="kpi-card"><div class="kpi-label">Total Orders</div><div class="kpi-val">${orders.length}</div><div class="kpi-sub">${enquiries.length} Enquiries &bull; ${quotes.length} Quotes</div></div>
        <div class="kpi-card"><div class="kpi-label">Total Billed Sales</div><div class="kpi-val">${canMoney ? "$" + totalSales.toLocaleString() : "Restricted"}</div><div class="kpi-sub">All order types</div></div>
        <div class="kpi-card"><div class="kpi-label">Cash Paid</div><div class="kpi-val" style="color:var(--success-text);">${canMoney ? "$" + totalPaid.toLocaleString() : "Restricted"}</div><div class="kpi-sub">Early-pay rebates: $${totalDisc.toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">Pending Balance</div><div class="kpi-val">${canMoney ? "$" + totalPending.toLocaleString() : "Restricted"}</div><div class="kpi-sub">Within Net ${c.defaultTermDays}d terms</div></div>
        <div class="kpi-card"><div class="kpi-label">Overdue Amount</div><div class="kpi-val" style="color:${totalOverdue > 0 ? "var(--danger-text)" : "inherit"};">${canMoney ? "$" + totalOverdue.toLocaleString() : "Restricted"}</div><div class="kpi-sub">${totalOverdue > 0 ? "Action needed" : "All current"}</div></div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${tab === "orders" ? "active" : ""}" onclick="CVH_APP.setDetailTab('orders')">Orders (${orders.length})</button>
        <button class="tab-btn ${tab === "quotes" ? "active" : ""}" onclick="CVH_APP.setDetailTab('quotes')">Enquiries &amp; Quotations (${quotes.length})</button>
        <button class="tab-btn ${tab === "payments" ? "active" : ""}" onclick="CVH_APP.setDetailTab('payments')">Payments &amp; Early-Pay Discounts (${payments.length})</button>
        <button class="tab-btn ${tab === "shipments" ? "active" : ""}" onclick="CVH_APP.setDetailTab('shipments')">Shipments &amp; Tracking (${shipments.length})</button>
        <button class="tab-btn ${tab === "history" ? "active" : ""}" onclick="CVH_APP.setDetailTab('history')">Full History (${CVH_DATA.historyEvents.filter(e => e.customerId === c.id).length})</button>
      </div>

      ${tab === "orders" ? `
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Order ID</th><th>Type</th><th>Supplier</th><th>Product</th><th>Salesguy &amp; Comm</th><th>Status</th><th>Value</th></tr></thead>
              <tbody>
                ${orders.map(o => `
                  <tr>
                    <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${o.id}')">${o.id}</button><br><span class="small muted">${o.orderDate}</span></td>
                    <td><span class="badge badge-dark">${o.orderType}</span></td>
                    <td><button class="link-btn" onclick="CVH_APP.open360('supplier', '${o.supplierId}')">${o.supplierName}</button></td>
                    <td><button class="link-btn" onclick="CVH_APP.open360('product', '${o.productId}')">${o.item}</button> (${o.qty.toLocaleString()})</td>
                    <td><button class="link-btn" onclick="CVH_APP.open360('salesrep', '${o.salesRepId}')">${o.salesRepName}</button><br><span class="small muted">${o.commissionType === "fixed" ? `$${o.commissionAmount.toLocaleString()} Fixed` : `${o.commissionPct}% ($${o.commissionAmount.toLocaleString()})`}</span></td>
                    <td><span class="badge badge-info">${o.status}</span></td>
                    <td class="mono">$${o.totalSelling.toLocaleString()}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : tab === "quotes" ? `
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Quotation #</th><th>Enquiry</th><th>Item &amp; Qty</th><th>COO Status</th><th>Customer Decision</th><th>Linked Order</th></tr></thead>
              <tbody>
                ${quotes.map(q => `
                  <tr>
                    <td class="mono"><strong>${q.id}</strong> (${q.version})</td>
                    <td class="mono">${q.enquiryId}</td>
                    <td>${q.item} (${q.qty.toLocaleString()})</td>
                    <td><span class="badge badge-info">${q.cooStatus}</span></td>
                    <td><span class="badge">${q.customerDecision}</span></td>
                    <td>${q.convertedOrderId ? `<button class="link-btn mono" onclick="CVH_APP.open360('order', '${q.convertedOrderId}')">${q.convertedOrderId}</button>` : "—"}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : tab === "payments" ? `
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Payment ID</th><th>Date</th><th>Order</th><th>Invoice</th><th>Early-Pay Rebate</th><th>Cash Received</th><th>Type</th></tr></thead>
              <tbody>
                ${payments.map(p => `
                  <tr>
                    <td class="mono">${p.id}</td>
                    <td class="mono">${p.date}</td>
                    <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${p.orderId}')">${p.orderId}</button></td>
                    <td class="mono">$${p.invoiceAmount.toLocaleString()}</td>
                    <td class="mono">${p.earlyPayDiscount > 0 ? `<span class="badge badge-purple">-$${p.earlyPayDiscount}</span>` : "$0"}</td>
                    <td class="mono"><strong>$${p.amount.toLocaleString()}</strong></td>
                    <td class="small">${p.type}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : tab === "shipments" ? `
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Shipment</th><th>Order</th><th>Type</th><th>Carrier</th><th>Current Location</th><th>US ETA</th></tr></thead>
              <tbody>
                ${shipments.map(s => `
                  <tr>
                    <td class="mono">${s.id}</td>
                    <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${s.orderId}')">${s.orderId}</button></td>
                    <td><span class="badge badge-dark">${s.orderType}</span></td>
                    <td>${s.carrier}</td>
                    <td>${s.currentLocation}</td>
                    <td class="mono">${s.expectedArrivalUs}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : this.renderHistoryTimeline(CVH_DATA.historyEvents.filter(e => e.customerId === c.id), state, `Complete Customer History — ${c.company}`)}
    `;
  },

  renderSupplier360(supplierId, state) {
    const s = CVH_DATA.suppliers.find(x => x.id === supplierId);
    if (!s) return `<div class="banner banner-danger">Supplier not found.</div>`;
    const products = CVH_DATA.products.filter(p => p.supplierId === s.id);
    const orders = CVH_DATA.orders.filter(o => o.supplierId === s.id);
    const prods = CVH_DATA.productions.filter(pr => pr.supplierId === s.id);

    return `
      <div class="breadcrumb">
        <button class="link-btn" onclick="CVH_APP.navigate('master-data')">Master Data</button> /
        <span>Supplier 360°</span> / <strong>${s.name}</strong>
      </div>

      <div class="hero-360">
        <div class="flex-between">
          <div>
            <div class="page-title-row">
              <h1>${s.name}</h1>
              <span class="badge badge-blue mono">${s.id}</span>
              <span class="badge ${s.status === "Active" ? "badge-success" : "badge-danger"}">${s.status}</span>
            </div>
            <div class="small muted mt-8">${s.country} (${s.city}) &bull; ${s.address}</div>
            <div class="small mt-8"><strong>Contact:</strong> ${s.contacts} &bull; <strong>Categories:</strong> ${s.categories.join(", ")}</div>
          </div>
          <div class="page-actions">
            <button class="btn" onclick="CVH_APP.toggleSupplierStatus('${s.id}')">${s.status === "Active" ? "Deactivate Supplier" : "Activate Supplier"}</button>
          </div>
        </div>
      </div>

      <div class="grid-4 mb-12">
        <div class="kpi-card"><div class="kpi-label">Total Orders</div><div class="kpi-val">${s.orderCount}</div><div class="kpi-sub">${orders.length} in current tracker</div></div>
        <div class="kpi-card"><div class="kpi-label">QC Pass Rate</div><div class="kpi-val" style="color:var(--success-text);">${s.qcPassRate}</div><div class="kpi-sub">${s.qcHistory}</div></div>
        <div class="kpi-card"><div class="kpi-label">Avg Lead Time</div><div class="kpi-val">${s.avgLeadDays}d</div><div class="kpi-sub">Origin: ${s.country}</div></div>
        <div class="kpi-card"><div class="kpi-label">Compliance Docs (S3)</div><div class="kpi-val">${s.docs.length}</div><div class="kpi-sub">${s.docs.join(", ")}</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Products Supplied (${products.length})</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Code</th><th>Product Name</th><th>Status</th></tr></thead>
              <tbody>
                ${products.map(p => `
                  <tr>
                    <td class="mono"><button class="link-btn" onclick="CVH_APP.open360('product', '${p.id}')">${p.code}</button></td>
                    <td>${p.name}</td>
                    <td><span class="badge badge-success">${p.status}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">Production &amp; QC History (${prods.length})</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Inspector</th><th>Stage</th><th>COO Decision</th></tr></thead>
              <tbody>
                ${prods.map(pr => `
                  <tr>
                    <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${pr.orderId}')">${pr.orderId}</button></td>
                    <td>${pr.assignedInspector}</td>
                    <td>${pr.inspectionStage}</td>
                    <td><span class="badge ${pr.cooQcStatus === "Approved" ? "badge-success" : "badge-warn"}">${pr.cooQcStatus}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><span class="card-title">Linked Customer Orders &amp; Supplier POs (${orders.length})</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order ID</th><th>Supplier PO</th><th>Customer</th><th>Type</th><th>Status</th><th>Value</th></tr></thead>
            <tbody>
              ${orders.map(o => `
                <tr>
                  <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${o.id}')">${o.id}</button></td>
                  <td class="mono">${o.supplierPoNo}</td>
                  <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${o.customerId}')">${o.customerName}</button></td>
                  <td><span class="badge badge-dark">${o.orderType}</span></td>
                  <td><span class="badge badge-info">${o.status}</span></td>
                  <td class="mono">$${o.totalSelling.toLocaleString()}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${this.renderHistoryTimeline(CVH_DATA.historyEvents.filter(e => e.supplierId === s.id), state, `Full Supplier History — ${s.name}`)}
    `;
  },

  renderProduct360(productId, state) {
    const p = CVH_DATA.products.find(x => x.id === productId);
    if (!p) return `<div class="banner banner-danger">Product not found.</div>`;
    const role = CVH_APP.getCurrentRole();
    const orders = CVH_DATA.orders.filter(o => o.productId === p.id);

    return `
      <div class="breadcrumb">
        <button class="link-btn" onclick="CVH_APP.navigate('master-data')">Master Data</button> /
        <span>Product 360°</span> / <strong>${p.code}</strong>
      </div>

      <div class="hero-360">
        <div class="flex-between">
          <div>
            <div class="page-title-row">
              <h1>${p.name}</h1>
              <span class="badge badge-blue mono">${p.code}</span>
              <span class="badge badge-success">${p.status}</span>
            </div>
            <div class="small muted mt-8">${p.description} &bull; ${p.specs}</div>
            <div class="small mt-8">
              <strong>Primary Manufacturer:</strong> <button class="link-btn" onclick="CVH_APP.open360('supplier', '${p.supplierId}')">${p.supplierName}</button>
              &bull; <span class="badge">Inventory = Details Only (No Stock Qty per SOW)</span>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Price History (${role.canSeeCostMargin ? "Manufacturer / CVH Cost / Selling" : "Selling Price Only"})</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Effective Date</th>${role.canSeeCostMargin ? `<th>Mfg Price</th><th>CVH Cost</th>` : ""}<th>Selling Price</th></tr></thead>
              <tbody>
                ${p.priceHistory.map(ph => `
                  <tr>
                    <td class="mono">${ph.date}</td>
                    ${role.canSeeCostMargin ? `<td class="mono">${ph.mfgPrice}</td><td class="mono">${ph.cvhCost}</td>` : ""}
                    <td class="mono"><strong>${ph.sellingPrice}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">Design Files &amp; Orders Using This Product (${orders.length})</span></div>
          <div class="flex-gap mb-12">${p.files.map(f => `<span class="badge mono">${f}</span>`).join("")}</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Qty</th><th>Status</th></tr></thead>
              <tbody>
                ${orders.map(o => `
                  <tr>
                    <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${o.id}')">${o.id}</button></td>
                    <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${o.customerId}')">${o.customerName}</button></td>
                    <td class="mono">${o.qty.toLocaleString()}</td>
                    <td><span class="badge">${o.status}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      ${this.renderHistoryTimeline(CVH_DATA.historyEvents.filter(e => e.productId === p.id), state, `Full Product History — ${p.code}`)}
    `;
  },

  renderSalesRep360(repId, state) {
    const rep = CVH_DATA.salesReps.find(r => r.id === repId);
    if (!rep) return `<div class="banner banner-danger">Salesperson not found.</div>`;
    const repOrders = CVH_DATA.orders.filter(o => o.salesRepId === rep.id);
    const totalSales = repOrders.reduce((s, o) => s + o.totalSelling, 0);
    const totalComm = repOrders.reduce((s, o) => s + o.commissionAmount, 0);
    const heldComm = repOrders.filter(o => o.commissionStatus.startsWith("Held")).reduce((s, o) => s + o.commissionAmount, 0);
    const eligibleComm = repOrders.filter(o => o.commissionStatus.startsWith("Eligible")).reduce((s, o) => s + o.commissionAmount, 0);
    const paidComm = repOrders.filter(o => o.commissionStatus === "Paid Out").reduce((s, o) => s + o.commissionAmount, 0);

    return `
      <div class="breadcrumb">
        <button class="link-btn" onclick="CVH_APP.navigate('payments')">Payments &amp; Commissions</button> /
        <span>Salesperson 360°</span> / <strong>${rep.name}</strong>
      </div>

      <div class="hero-360">
        <div class="flex-between">
          <div>
            <div class="page-title-row">
              <h1>${rep.name}</h1>
              <span class="badge badge-blue mono">${rep.id}</span>
              <span class="badge badge-success">${rep.type}</span>
            </div>
            <div class="small muted mt-8">${rep.email} &bull; ${rep.phone}</div>
            <div class="small mt-8"><strong>Commission Policy:</strong> ${rep.commissionPolicy || "Order-Wise (% or Fixed $ — decided per order; unlocks after 60-day term)"}</div>
          </div>
          <div class="page-actions">
            <button class="btn" onclick="CVH_APP.openPrintableDoc('commission', '${rep.id}')">Print Commission Statement</button>
          </div>
        </div>
      </div>

      <div class="banner banner-info">
        <div><strong>60-Day Commission Release Policy:</strong> Even if a customer pays early (availing a custom % or fixed-amount Early-Pay Discount), the salesperson's commission remains <strong>Held in 60-Day Escrow</strong> until the full 60-day term matures.</div>
      </div>

      <div class="grid-5 mb-12">
        <div class="kpi-card"><div class="kpi-label">Orders Brought</div><div class="kpi-val">${repOrders.length}</div><div class="kpi-sub">Total Sales: $${totalSales.toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">Total Commission</div><div class="kpi-val">$${totalComm.toLocaleString()}</div><div class="kpi-sub">Order-wise (% or Fixed $)</div></div>
        <div class="kpi-card"><div class="kpi-label">Held (60-Day Escrow)</div><div class="kpi-val" style="color:var(--warn-text);">$${heldComm.toLocaleString()}</div><div class="kpi-sub">Early-paid, awaiting Day 60</div></div>
        <div class="kpi-card"><div class="kpi-label">Eligible for Payout</div><div class="kpi-val" style="color:var(--success-text);">$${eligibleComm.toLocaleString()}</div><div class="kpi-sub">60 days matured &amp; paid</div></div>
        <div class="kpi-card"><div class="kpi-label">Paid Out</div><div class="kpi-val">$${paidComm.toLocaleString()}</div><div class="kpi-sub">Disbursed to rep</div></div>
      </div>

      <div class="card">
        <div class="card-header"><span class="card-title">Order-Wise Commission Ledger &amp; 60-Day Maturity Tracker</span></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order &amp; Date</th>
                <th>Customer</th>
                <th>Order Value</th>
                <th>Customer Payment &amp; Early-Pay</th>
                <th>Commission</th>
                <th>60-Day Unlock Date</th>
                <th>Commission Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${repOrders.map(o => {
                const daysLeft = CVH_APP.daysBetween(CVH_DATA.systemDate, o.commissionUnlockDate);
                return `
                  <tr>
                    <td><button class="link-btn mono" onclick="CVH_APP.open360('order', '${o.id}')">${o.id}</button><br><span class="small muted">${o.orderDate}</span></td>
                    <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${o.customerId}')">${o.customerName}</button></td>
                    <td class="mono">$${o.totalSelling.toLocaleString()}</td>
                    <td class="small">
                      <span class="badge ${o.paymentStatus === "Paid" ? "badge-success" : "badge-warn"}">${o.paymentStatus}</span>
                      ${o.paidEarly ? `<br><span class="badge badge-purple mt-8">Early Paid (${CVH_APP.formatEarlyPayOffer(o)} = -$${o.earlyPayDiscountTaken})</span>` : ""}
                    </td>
                    <td class="mono"><strong>$${o.commissionAmount.toLocaleString()}</strong><br><span class="small muted">(${o.commissionType === "fixed" ? "Fixed" : o.commissionPct + "%"})</span></td>
                    <td class="mono">${o.commissionUnlockDate}<br><span class="small muted">${daysLeft > 0 ? `${daysLeft}d remaining` : "Matured"}</span></td>
                    <td><span class="badge ${o.commissionStatus.startsWith("Eligible") || o.commissionStatus === "Paid Out" ? "badge-success" : o.commissionStatus.startsWith("Held") ? "badge-warn" : "badge-danger"}">${o.commissionStatus}</span></td>
                    <td>
                      ${o.commissionStatus.startsWith("Eligible")
                        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.releaseCommission('${o.id}')">Release Payout</button>`
                        : o.commissionStatus === "Paid Out"
                          ? `<span class="small muted">Paid ${o.commissionPaidDate || ""}</span>`
                          : `<button class="btn btn-sm" disabled title="Locked until customer pays & 60-day term matures">Locked (60d Rule)</button>`}
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${this.renderHistoryTimeline(CVH_DATA.historyEvents.filter(e => e.salesRepId === rep.id), state, `Full Salesperson Activity & Commission History — ${rep.name}`)}
    `;
  },

  renderOrder360(orderId, state) {
    const o = CVH_DATA.orders.find(x => x.id === orderId);
    if (!o) return `<div class="banner banner-danger">Order not found.</div>`;
    const role = CVH_APP.getCurrentRole();
    const stages = ["Draft", "Pending COO Approval", "Approved", "In Production", "Under QC", "Shipped", "In Transit", "Arrived", "Delivered", "Closed"];
    const currIdx = stages.indexOf(o.status);
    const tab = state.detailTab || "overview";

    const prod = CVH_DATA.productions.find(p => p.orderId === o.id);
    const shp = CVH_DATA.shipments.find(s => s.orderId === o.id);
    const clr = CVH_DATA.clearanceRecords.find(c => c.orderId === o.id);
    const pays = CVH_DATA.payments.filter(p => p.orderId === o.id);
    const audit = CVH_DATA.auditTrail.filter(a => a.record === o.id || a.record === o.quotationId);
    const daysLeft = CVH_APP.daysBetween(CVH_DATA.systemDate, o.commissionUnlockDate);

    return `
      <div class="breadcrumb">
        <button class="link-btn" onclick="CVH_APP.navigate('orders')">Orders &amp; Supplier POs</button> /
        <span>Order 360° Workspace</span> / <strong>${o.id}</strong>
      </div>

      <div class="hero-360">
        <div class="flex-between">
          <div>
            <div class="page-title-row">
              <h1>Order ${o.id}</h1>
              <span class="badge badge-dark">${o.orderType}</span>
              <span class="badge badge-info">${o.status}</span>
              ${o.locked ? `<span class="badge badge-warn">Locked (Awaiting COO)</span>` : ""}
            </div>
            <div class="small mt-8">
              <strong>Customer:</strong> <button class="link-btn" onclick="CVH_APP.open360('customer', '${o.customerId}')">${o.customerName}</button> (PO: <code>${o.customerPoNo}</code>) &bull;
              <strong>Supplier:</strong> <button class="link-btn" onclick="CVH_APP.open360('supplier', '${o.supplierId}')">${o.supplierName} (${o.country})</button> (SPO: <code>${o.supplierPoNo}</code>)
            </div>
            <div class="small mt-8">
              <strong>Product:</strong> <button class="link-btn" onclick="CVH_APP.open360('product', '${o.productId}')">${o.item}</button> (${o.qty.toLocaleString()} pcs) &bull;
              <strong>Salesguy:</strong> <button class="link-btn" onclick="CVH_APP.open360('salesrep', '${o.salesRepId}')">${o.salesRepName}</button> (${o.commissionType === "fixed" ? `$${o.commissionAmount.toLocaleString()} Fixed` : `${o.commissionPct}% = $${o.commissionAmount.toLocaleString()}`})
            </div>
          </div>
          <div class="page-actions">
            <button class="btn" onclick="CVH_APP.openPrintableDoc('po', '${o.id}')">Print Supplier PO</button>
            <button class="btn" onclick="CVH_APP.openOrderStatusModal('${o.id}')">Update Status</button>
            <button class="btn btn-primary" onclick="CVH_APP.openOrderAmendmentModal('${o.id}')">+ Amend Order</button>
          </div>
        </div>

        <div class="stepper">
          ${stages.map((st, idx) => `<span class="step-node ${idx < currIdx ? "done" : idx === currIdx ? "current" : ""}">${st}</span>`).join("")}
        </div>
        <div class="banner banner-info" style="margin-top:8px; margin-bottom:0;">
          <div><strong>Order-Wise Guided Flow:</strong> Current Stage: <strong>${o.status}</strong> &bull; Payment: <strong>${o.paymentStatus}</strong> &bull; Commission: <strong>${o.commissionStatus}</strong></div>
          <div class="flex-gap">${CVH_APP.renderOrderNextBtn(o)}</div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${tab === "overview" ? "active" : ""}" onclick="CVH_APP.setDetailTab('overview')">Overview &amp; Amendments</button>
        <button class="tab-btn ${tab === "qc" ? "active" : ""}" onclick="CVH_APP.setDetailTab('qc')">Production &amp; QC</button>
        <button class="tab-btn ${tab === "shipping" ? "active" : ""}" onclick="CVH_APP.setDetailTab('shipping')">Shipping &amp; Tracking</button>
        <button class="tab-btn ${tab === "docs" ? "active" : ""}" onclick="CVH_APP.setDetailTab('docs')">Port Clearance &amp; Docs</button>
        <button class="tab-btn ${tab === "finance" ? "active" : ""}" onclick="CVH_APP.setDetailTab('finance')">Payments, Early-Pay &amp; Commission</button>
        <button class="tab-btn ${tab === "audit" ? "active" : ""}" onclick="CVH_APP.setDetailTab('audit')">Full History (First &rarr; Last: ${CVH_DATA.historyEvents.filter(e => e.orderId === o.id || e.quotationId === o.quotationId).length})</button>
      </div>

      ${tab === "overview" ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><span class="card-title">Order &amp; Costing Summary</span></div>
            <div class="table-wrap">
              <table>
                <tbody>
                  <tr><td class="muted">Order Date / Term</td><td><strong class="mono">${o.orderDate}</strong> (Net ${o.paymentTermsDays} Days &bull; Due ${o.dueDate})</td></tr>
                  <tr><td class="muted">Quotation Ref</td><td class="mono">${o.quotationId}</td></tr>
                  <tr><td class="muted">Shipping Destination</td><td>${o.shippingDest}</td></tr>
                  <tr><td class="muted">Order Selling Total</td><td class="mono"><strong>$${o.totalSelling.toLocaleString()}</strong></td></tr>
                  ${role.canSeeCostMargin ? `<tr><td class="muted">CVH Landed Cost / Margin</td><td class="mono">$${o.totalCvhCost.toLocaleString()} (Gross Margin: $${(o.totalSelling - o.totalCvhCost).toLocaleString()})</td></tr>` : ""}
                </tbody>
              </table>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">Order Amendments &amp; COO Re-Approval</span></div>
            ${o.amendments.length ? o.amendments.map(a => `
              <div class="banner" style="margin-bottom:8px;">
                <div><strong>${a.version}</strong> (${a.date}): ${a.summary}<br><span class="small muted">Approved by ${a.approvedBy}</span></div>
              </div>
            `).join("") : `<div class="small muted">No post-approval amendments recorded.</div>`}
          </div>
        </div>
      ` : tab === "qc" ? `
        <div class="card">
          ${prod ? `
            <div class="card-header">
              <span class="card-title">${prod.id} — ${prod.location} (Inspector: ${prod.assignedInspector})</span>
              <span class="badge ${prod.cooQcStatus === "Approved" ? "badge-success" : "badge-warn"}">COO QC: ${prod.cooQcStatus}</span>
            </div>
            <div class="grid-2">
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Parameter</th><th>Status</th><th>Notes</th></tr></thead>
                  <tbody>${prod.checklist.map(c => `<tr><td>${c.param}</td><td><span class="badge badge-success">${c.status}</span></td><td class="small">${c.note}</td></tr>`).join("")}</tbody>
                </table>
              </div>
              <div class="grid-2">
                ${prod.images.map((im, i) => `<div class="photo-card"><div class="photo-thumb">${CVH_ICONS.qcIllustration(im, i)}</div><div class="photo-caption"><span class="mono small">${im}</span></div></div>`).join("")}
              </div>
            </div>
          ` : `<div class="small muted">Production record not created yet for ${o.id}.</div>`}
        </div>
      ` : tab === "shipping" ? `
        <div class="card">
          ${shp ? `
            <div class="card-header">
              <span class="card-title">${shp.id} — ${shp.carrier}</span>
              <span class="badge badge-info">${shp.status}</span>
            </div>
            <p class="small mb-12"><strong>Route:</strong> ${shp.originPort} &rarr; ${shp.destinationPort} &bull; <strong>US ETA:</strong> ${shp.expectedArrivalUs} &bull; <strong>Trucking:</strong> ${shp.truckingInfo.provider}</p>
            <div class="timeline">
              ${shp.timeline.map(t => `<div class="timeline-item"><div class="small"><strong>${t.date}</strong> &mdash; ${t.location}</div><div class="small muted">${t.note}</div></div>`).join("")}
            </div>
          ` : `<div class="small muted">Shipment will be created after COO approves Final QC.</div>`}
        </div>
      ` : tab === "docs" ? `
        <div class="card">
          ${clr ? `
            <div class="card-header">
              <span class="card-title">Port Clearance Checklist (${clr.clearanceStatus})</span>
              <span class="mono small">Charges: ${clr.clearanceCharges}</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Document</th><th>Status</th><th>Version</th><th>S3 File</th></tr></thead>
                <tbody>${clr.requiredDocs.map(d => `<tr><td>${d.type}</td><td><span class="badge ${d.status === "Shared" ? "badge-success" : d.status === "Received" ? "badge-info" : "badge-danger"}">${d.status}</span></td><td class="mono">${d.version}</td><td class="mono small">${d.file || "Missing"}</td></tr>`).join("")}</tbody>
              </table>
            </div>
          ` : `<div class="small muted">No port clearance checklist linked (FOB or pre-shipment).</div>`}
        </div>
      ` : tab === "finance" ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Customer Payment &amp; Early-Pay Discount</span>
              <button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordPaymentModal('${o.id}')">+ Record Payment</button>
            </div>
            <div class="table-wrap mb-12">
              <table>
                <tbody>
                  <tr><td class="muted">Invoice Total</td><td class="mono">$${o.totalSelling.toLocaleString()}</td></tr>
                  <tr><td class="muted">Terms &amp; Early-Pay Offer</td><td>Net ${o.paymentTermsDays} Days (${CVH_APP.formatEarlyPayOffer(o)} discount if paid by ${o.earlyPayCutoffDate})</td></tr>
                  <tr><td class="muted">Early-Pay Discount Availed</td><td class="mono">${o.paidEarly ? `<span class="badge badge-purple">-$${o.earlyPayDiscountTaken.toLocaleString()} (${CVH_APP.formatEarlyPayOffer(o)} Applied)</span>` : "$0"}</td></tr>
                  <tr><td class="muted">Net Cash Received</td><td class="mono"><strong>$${o.paidAmount.toLocaleString()}</strong></td></tr>
                  <tr><td class="muted">Pending / Overdue</td><td class="mono">$${o.pendingAmount.toLocaleString()} / <strong style="color:var(--danger-text);">$${o.dueAmount.toLocaleString()}</strong></td></tr>
                </tbody>
              </table>
            </div>
            <div class="small muted">Receipts: ${pays.length ? pays.map(p => `${p.id} ($${p.amount.toLocaleString()} on ${p.date})`).join(", ") : "None yet"}</div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Salesguy Commission &amp; 60-Day Lock Status</span>
              <button class="btn btn-sm" onclick="CVH_APP.open360('salesrep', '${o.salesRepId}')">Salesperson 360° &rarr;</button>
            </div>
            <div class="table-wrap mb-12">
              <table>
                <tbody>
                  <tr><td class="muted">Salesperson</td><td><strong>${o.salesRepName}</strong></td></tr>
                  <tr><td class="muted">Order-Wise Commission</td><td class="mono"><strong>${o.commissionType === "fixed" ? `$${o.commissionAmount.toLocaleString()} Fixed` : `${o.commissionPct}% = $${o.commissionAmount.toLocaleString()}`}</strong></td></tr>
                  <tr><td class="muted">60-Day Maturity Unlock Date</td><td class="mono"><strong>${o.commissionUnlockDate}</strong> (${daysLeft > 0 ? `${daysLeft} days left` : "60-day term matured"})</td></tr>
                  <tr><td class="muted">Commission Status</td><td><span class="badge ${o.commissionStatus.startsWith("Eligible") || o.commissionStatus === "Paid Out" ? "badge-success" : "badge-warn"}">${o.commissionStatus}</span></td></tr>
                </tbody>
              </table>
            </div>
            ${o.paidEarly && daysLeft > 0 ? `
              <div class="banner banner-warn" style="margin-bottom:0;">
                <div>Customer paid early (taking ${CVH_APP.formatEarlyPayOffer(o)} discount), so cash is received, <strong>but commission remains locked until ${o.commissionUnlockDate}</strong> (60-day rule).</div>
              </div>
            ` : ""}
          </div>
        </div>
      ` : `
        ${this.renderHistoryTimeline(CVH_DATA.historyEvents.filter(e => e.orderId === o.id || e.quotationId === o.quotationId), state, `First-to-Last Lifecycle History — ${o.id}`)}
        <div class="card">
          <div class="card-header"><span class="card-title">System Audit Log Entries (${audit.length})</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Change</th></tr></thead>
              <tbody>${audit.length ? audit.map(a => `<tr><td class="mono small">${a.time}</td><td>${a.user}</td><td><span class="badge">${a.action}</span></td><td class="small">${a.prevVal} &rarr; ${a.newVal}</td></tr>`).join("") : `<tr><td colspan="4" class="muted">No audit entries matched.</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      `}
    `;
  }
};
