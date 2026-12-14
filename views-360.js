// ============================================================================
// views-360.js — Clean Single Order Detail Workspace & First-to-Last History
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
                    <span class="badge badge-blue">${ev.category}</span>
                  </div>
                  <span class="small muted">By: <strong>${ev.actor}</strong></span>
                </div>
                <div class="small muted mt-8">${ev.detail}</div>
                ${ev.files && ev.files.length ? `
                  <div class="flex-gap mt-8">${ev.files.map(f => `<span class="badge mono">${f}</span>`).join("")}</div>
                ` : ""}
              </div>
            `).join("")}
          </div>
        ` : `<div class="small muted">No history events recorded for this filter yet.</div>`}
      </div>
    `;
  },

  renderOrderDetail(orderId, state) {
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
    const daysLeft = CVH_APP.daysBetween(CVH_DATA.systemDate, o.commissionUnlockDate);

    return `
      <div class="page-head">
        <div>
          <div class="flex-gap mb-8">
            <button class="btn btn-sm" onclick="CVH_APP.navigate('orders')">&larr; Back to Orders</button>
            <span class="badge badge-dark">${o.orderType}</span>
            <span class="badge badge-info">${o.status}</span>
          </div>
          <h1>Order ${o.id} — ${o.customerName}</h1>
          <p class="page-desc">Customer PO: <span class="mono">${o.customerPoNo}</span> &bull; Supplier PO: <span class="mono">${o.supplierPoNo}</span> (${o.supplierName}, ${o.country})</p>
        </div>
        <div class="page-actions">
          <button class="btn" onclick="CVH_APP.openPrintableDoc('po', '${o.id}')">Print Supplier PO</button>
          <button class="btn" onclick="CVH_APP.openOrderStatusModal('${o.id}')">Update Status</button>
          <button class="btn btn-primary" onclick="CVH_APP.openOrderAmendmentModal('${o.id}')">+ Amend Order</button>
        </div>
      </div>

      <div class="card">
        <div class="stepper">
          ${stages.map((st, idx) => `<span class="step-node ${idx < currIdx ? "done" : idx === currIdx ? "current" : ""}">${st}</span>`).join("")}
        </div>
        <div class="banner banner-info" style="margin-top:10px; margin-bottom:0;">
          <div><strong>Current Stage:</strong> ${o.status} &bull; <strong>Payment:</strong> ${o.paymentStatus} &bull; <strong>Commission:</strong> ${o.commissionStatus}</div>
          <div>${CVH_APP.renderOrderNextBtn(o)}</div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${tab === "overview" ? "active" : ""}" onclick="CVH_APP.setDetailTab('overview')">1. Summary &amp; Amendments</button>
        <button class="tab-btn ${tab === "qc" ? "active" : ""}" onclick="CVH_APP.setDetailTab('qc')">2. Production &amp; QC</button>
        <button class="tab-btn ${tab === "shipping" ? "active" : ""}" onclick="CVH_APP.setDetailTab('shipping')">3. Shipping &amp; Port Docs</button>
        <button class="tab-btn ${tab === "finance" ? "active" : ""}" onclick="CVH_APP.setDetailTab('finance')">4. Payment &amp; Commission</button>
        <button class="tab-btn ${tab === "history" ? "active" : ""}" onclick="CVH_APP.setDetailTab('history')">5. Full History (${CVH_DATA.historyEvents.filter(e => e.orderId === o.id || e.quotationId === o.quotationId).length})</button>
      </div>

      ${tab === "overview" ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><span class="card-title">Order Information</span></div>
            <div class="table-wrap">
              <table>
                <tbody>
                  <tr><td class="muted">Product &amp; Qty</td><td><strong>${o.item}</strong> (${o.qty.toLocaleString()} pcs)</td></tr>
                  <tr><td class="muted">Order Date &amp; Terms</td><td class="mono">${o.orderDate} (Net ${o.paymentTermsDays}d &bull; Due ${o.dueDate})</td></tr>
                  <tr><td class="muted">Shipping Destination</td><td>${o.shippingDest}</td></tr>
                  <tr><td class="muted">Order Selling Total</td><td class="mono"><strong>$${o.totalSelling.toLocaleString()}</strong></td></tr>
                  ${role.canSeeCostMargin ? `<tr><td class="muted">CVH Cost / Margin</td><td class="mono">$${o.totalCvhCost.toLocaleString()} (Margin: $${(o.totalSelling - o.totalCvhCost).toLocaleString()})</td></tr>` : ""}
                </tbody>
              </table>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">Amendments &amp; Approvals</span></div>
            ${o.amendments.length ? o.amendments.map(a => `
              <div class="banner" style="margin-bottom:8px;">
                <div><strong>${a.version}</strong> (${a.date}): ${a.summary}<div class="small muted">Approved by: ${a.approvedBy}</div></div>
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
                  <thead><tr><th>Checklist Check</th><th>Status</th><th>Notes</th></tr></thead>
                  <tbody>${prod.checklist.map(c => `<tr><td>${c.param}</td><td><span class="badge badge-success">${c.status}</span></td><td class="small">${c.note}</td></tr>`).join("")}</tbody>
                </table>
              </div>
              <div class="grid-2">
                ${prod.images.map((im, i) => `<div class="photo-card"><div class="photo-thumb">${CVH_ICONS.qcIllustration(im, i)}</div><div class="photo-caption"><span class="mono small">${im}</span></div></div>`).join("")}
              </div>
            </div>
          ` : `<div class="small muted">Production record will be created once COO approves Supplier PO release.</div>`}
        </div>
      ` : tab === "shipping" ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><span class="card-title">Shipment &amp; Tracking</span></div>
            ${shp ? `
              <p class="small mb-12"><strong>${shp.carrier}</strong> &bull; ${shp.originPort} &rarr; ${shp.destinationPort} (ETA: ${shp.expectedArrivalUs})</p>
              <div class="timeline">${shp.timeline.map(t => `<div class="timeline-item"><div class="small"><strong>${t.date}</strong> — ${t.location}</div><div class="small muted">${t.note}</div></div>`).join("")}</div>
            ` : `<div class="small muted">Shipment will be created after COO approves Final QC.</div>`}
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">Port Clearance &amp; Documents</span></div>
            ${clr ? `
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Document</th><th>Status</th><th>File</th></tr></thead>
                  <tbody>${clr.requiredDocs.map(d => `<tr><td>${d.type}</td><td><span class="badge ${d.status === "Shared" ? "badge-success" : d.status === "Received" ? "badge-info" : "badge-danger"}">${d.status}</span></td><td class="mono small">${d.file || "Missing"}</td></tr>`).join("")}</tbody>
                </table>
              </div>
            ` : `<div class="small muted">Document checklist not created yet.</div>`}
          </div>
        </div>
      ` : tab === "finance" ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Customer Payment &amp; Early-Pay Discount</span>
              ${o.paymentStatus !== "Paid" ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordPaymentModal('${o.id}')">+ Record Payment</button>` : ""}
            </div>
            <div class="table-wrap mb-12">
              <table>
                <tbody>
                  <tr><td class="muted">Invoice Total</td><td class="mono">$${o.totalSelling.toLocaleString()}</td></tr>
                  <tr><td class="muted">Early-Pay Offer</td><td>Net ${o.paymentTermsDays}d (${CVH_APP.formatEarlyPayOffer(o)} by ${o.earlyPayCutoffDate})</td></tr>
                  <tr><td class="muted">Discount Taken</td><td class="mono">${o.paidEarly ? `<span class="badge badge-purple">-$${o.earlyPayDiscountTaken.toLocaleString()}</span>` : "$0"}</td></tr>
                  <tr><td class="muted">Net Cash Paid</td><td class="mono"><strong>$${o.paidAmount.toLocaleString()}</strong></td></tr>
                  <tr><td class="muted">Balance Pending / Due</td><td class="mono">$${(o.pendingAmount + o.dueAmount).toLocaleString()}</td></tr>
                </tbody>
              </table>
            </div>
            <div class="small muted">Receipts: ${pays.length ? pays.map(p => `${p.id} ($${p.amount.toLocaleString()} on ${p.date})`).join(", ") : "None yet"}</div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Salesperson Commission (60-Day Rule)</span>
              <button class="btn btn-sm" onclick="CVH_APP.openEditCommissionModal('${o.id}')">Edit Terms</button>
            </div>
            <div class="table-wrap mb-12">
              <table>
                <tbody>
                  <tr><td class="muted">Salesperson</td><td><strong>${o.salesRepName}</strong></td></tr>
                  <tr><td class="muted">Order-Wise Commission</td><td class="mono"><strong>${o.commissionType === "fixed" ? `$${o.commissionAmount.toLocaleString()} Fixed` : `${o.commissionPct}% = $${o.commissionAmount.toLocaleString()}`}</strong></td></tr>
                  <tr><td class="muted">60-Day Unlock Date</td><td class="mono"><strong>${o.commissionUnlockDate}</strong> (${daysLeft > 0 ? `${daysLeft}d left` : "Matured"})</td></tr>
                  <tr><td class="muted">Commission Status</td><td><span class="badge ${o.commissionStatus.startsWith("Eligible") || o.commissionStatus === "Paid Out" ? "badge-success" : "badge-warn"}">${o.commissionStatus}</span></td></tr>
                </tbody>
              </table>
            </div>
            ${o.paidEarly && daysLeft > 0 ? `<div class="banner banner-warn" style="margin-bottom:0;"><div>Customer paid early, <strong>so cash is received, but commission stays locked until ${o.commissionUnlockDate}</strong> (60-day rule).</div></div>` : ""}
          </div>
        </div>
      ` : this.renderHistoryTimeline(CVH_DATA.historyEvents.filter(e => e.orderId === o.id || e.quotationId === o.quotationId), state, `Complete History — ${o.id}`)}
    `;
  }
};
