// ============================================================================
// app.js — State Controller, 360° Routing, Custom CRUD & 60-Day Commission Engine
// ============================================================================

window.CVH_APP = (function () {
  const STORAGE_KEY = "CVH_PLATFORM_DATA_V3";
  const INITIAL_SNAPSHOT = JSON.parse(JSON.stringify(CVH_DATA));

  (function loadPersistedData() {
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.orders) && Array.isArray(parsed.historyEvents)) {
            Object.assign(CVH_DATA, parsed);
          }
        }
      }
    } catch (e) {}
  })();

  function persistData() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(CVH_DATA));
      }
    } catch (e) {}
  }

  function resetDemoData() {
    Object.assign(CVH_DATA, JSON.parse(JSON.stringify(INITIAL_SNAPSHOT)));
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    toast("Demo dataset & saved history reset to initial state.");
    render();
  }

  const state = {
    loggedIn: true,
    currentRoleId: "main_admin",
    activePage: "dashboard",
    detail360: null, // { type: 'customer'|'supplier'|'product'|'order'|'salesrep', id }
    detailTab: "overview",
    historyCatFilter: "ALL",
    globalSearch: "",
    authOtpStep: false,
    authError: "",
    dashTab: "overview",
    dashFilterPeriod: "Q4-2026",
    dashFilterCustomer: "ALL",
    dashFilterSupplier: "ALL",
    aprFilterType: "ALL",
    aprSearch: "",
    enqTab: "enquiries",
    ordFilterType: "ALL",
    ordFilterStatus: "ALL",
    selectedProdId: null,
    shpFilterType: "ALL",
    selectedShpId: null,
    clrOrderId: null,
    mdTab: "suppliers",
    mdSearch: "",
    commsTab: "audit",
    auditSearch: "",
    rbacRoleId: "sales"
  };

  function getCurrentRole() {
    return CVH_DATA.roles.find(r => r.id === state.currentRoleId) || CVH_DATA.roles[0];
  }

  function hasAccess(pageKey) {
    const mapped = pageKey === "quotations" ? "enquiries" : pageKey === "reports" ? "dashboard" : pageKey;
    const p = getCurrentRole().permissions[mapped];
    return p ? !!p.view : false;
  }

  function addDays(dateStr, days) {
    const d = new Date(dateStr + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function daysBetween(fromStr, toStr) {
    const a = new Date(fromStr + "T00:00:00Z");
    const b = new Date(toStr + "T00:00:00Z");
    return Math.round((b - a) / 86400000);
  }

  function nowStamp() {
    const t = new Date();
    const hh = String(t.getHours()).padStart(2, "0");
    const mm = String(t.getMinutes()).padStart(2, "0");
    const ss = String(t.getSeconds()).padStart(2, "0");
    return `${CVH_DATA.systemDate} ${hh}:${mm}:${ss}`;
  }

  function recordHistory({
    category = "Approvals & Status",
    orderId = null,
    enquiryId = null,
    quotationId = null,
    customerId = null,
    supplierId = null,
    productId = null,
    salesRepId = null,
    title,
    detail,
    files = [],
    module = "SYS",
    record = "SYSTEM",
    action = "UPDATE",
    prevVal = "—",
    newVal = ""
  }) {
    const stamp = nowStamp();
    const actor = getCurrentRole().userLabel;
    if (orderId && (!customerId || !supplierId || !salesRepId || !productId)) {
      const ord = CVH_DATA.orders.find(o => o.id === orderId);
      if (ord) {
        customerId = customerId || ord.customerId;
        supplierId = supplierId || ord.supplierId;
        productId = productId || ord.productId;
        salesRepId = salesRepId || ord.salesRepId;
      }
    }
    CVH_DATA.historyEvents.push({
      id: "HIS-" + (101 + CVH_DATA.historyEvents.length),
      timestamp: stamp.slice(0, 16),
      category,
      orderId,
      enquiryId,
      quotationId,
      customerId,
      supplierId,
      productId,
      salesRepId,
      actor,
      title,
      detail,
      files
    });
    CVH_DATA.auditTrail.unshift({
      id: "AUD-" + (5019 + CVH_DATA.auditTrail.length),
      time: stamp,
      user: actor,
      action,
      module,
      record,
      prevVal,
      newVal: newVal || title
    });
    persistData();
  }

  function formatEarlyPayOffer(o) {
    if (!o) return "0%";
    const val = Number(o.earlyPayDiscountValue) || 0;
    return o.earlyPayDiscountType === "fixed" ? `$${val.toLocaleString()} Fixed` : `${val}%`;
  }

  function calcEarlyPayDiscount(gross, type, val) {
    const v = Number(val) || 0;
    if (v <= 0 || gross <= 0) return 0;
    return type === "fixed" ? Math.min(gross, Math.round(v)) : Math.round(gross * (v / 100));
  }

  function evaluateAllCommissionMaturity() {
    CVH_DATA.orders.forEach(o => {
      if (o.commissionStatus === "Paid Out") return;
      const daysLeft = daysBetween(CVH_DATA.systemDate, o.commissionUnlockDate);
      if (o.paymentStatus === "Paid") {
        if (daysLeft <= 0) {
          o.commissionStatus = "Eligible for Payout (60 Days Matured)";
        } else {
          o.commissionStatus = o.paidEarly
            ? "Held (Early Paid — Unlocks after 60 Days)"
            : "Held (Awaiting 60-Day Maturity)";
        }
      } else if (o.dueAmount > 0) {
        o.commissionStatus = "Blocked (Customer Overdue)";
      } else {
        o.commissionStatus = "Pending Customer Payment";
      }
    });
  }

  function toast(msg) {
    const root = document.getElementById("toast-root");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function openModal(title, bodyHtml, footerHtml = "", wide = false) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) CVH_APP.closeModal()">
        <div class="modal ${wide ? "modal-wide" : ""}">
          <div class="modal-header">
            <h2>${title}</h2>
            <button class="btn btn-sm" onclick="CVH_APP.closeModal()">Close &times;</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ""}
        </div>
      </div>
    `;
  }

  function closeModal() {
    document.getElementById("modal-root").innerHTML = "";
  }

  function navigate(pageKey) {
    state.activePage = pageKey;
    state.detail360 = null;
    render();
  }

  function openOrderDetail(orderId) {
    state.detail360 = { type: "order", id: orderId };
    state.detailTab = "overview";
    render();
  }

  function openMasterDetailModal(type, id) {
    if (type === "supplier") {
      const s = CVH_DATA.suppliers.find(x => x.id === id);
      if (!s) return;
      const orders = CVH_DATA.orders.filter(o => o.supplierId === s.id);
      openModal(
        `Supplier Details — ${s.name}`,
        `
          <div class="grid-2 mb-12">
            <div><span class="small muted">Country &amp; City</span><br><strong>${s.country} (${s.city})</strong></div>
            <div><span class="small muted">Status &amp; QC Pass Rate</span><br><span class="badge ${s.status === "Active" ? "badge-success" : "badge-danger"}">${s.status}</span> &bull; <strong>${s.qcPassRate} QC</strong></div>
            <div><span class="small muted">Contacts</span><br>${s.contacts}</div>
            <div><span class="small muted">Address</span><br>${s.address}</div>
          </div>
          <div class="mb-12"><span class="small muted">Categories:</span> ${s.categories.join(", ")} &bull; <span class="small muted">Docs:</span> ${s.docs.join(", ")}</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Type</th><th>Status</th><th>Value</th></tr></thead>
              <tbody>${orders.map(o => `<tr><td class="mono">${o.id}</td><td>${o.customerName}</td><td>${o.orderType}</td><td>${o.status}</td><td class="mono">$${o.totalSelling.toLocaleString()}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        `,
        `<button class="btn btn-primary" onclick="CVH_APP.closeModal()">Close</button>`,
        true
      );
    } else if (type === "customer") {
      const c = CVH_DATA.customers.find(x => x.id === id);
      if (!c) return;
      const orders = CVH_DATA.orders.filter(o => o.customerId === c.id);
      openModal(
        `Customer Details — ${c.company}`,
        `
          <div class="grid-2 mb-12">
            <div><span class="small muted">Contacts</span><br>${c.contacts}</div>
            <div><span class="small muted">Payment Terms</span><br><span class="badge badge-purple">${c.paymentTerms}</span></div>
            <div style="grid-column:span 2;"><span class="small muted">Shipping Destination &amp; Address</span><br>${c.destinationType} &bull; ${c.address}</div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Supplier</th><th>Status</th><th>Total</th><th>Paid</th></tr></thead>
              <tbody>${orders.map(o => `<tr><td class="mono">${o.id}</td><td>${o.supplierName}</td><td>${o.status}</td><td class="mono">$${o.totalSelling.toLocaleString()}</td><td class="mono">$${o.paidAmount.toLocaleString()}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        `,
        `<button class="btn btn-primary" onclick="CVH_APP.closeModal()">Close</button>`,
        true
      );
    } else if (type === "product") {
      const p = CVH_DATA.products.find(x => x.id === id);
      if (!p) return;
      const role = getCurrentRole();
      openModal(
        `Product Details — ${p.code}`,
        `
          <p class="mb-12"><strong>${p.name}</strong><br><span class="small muted">${p.description} &bull; ${p.specs}</span><br><span class="small">Supplier: ${p.supplierName} &bull; Files: ${p.files.join(", ")}</span></p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Date</th>${role.canSeeCostMargin ? `<th>Mfg Price</th><th>CVH Cost</th>` : ""}<th>Selling Price</th></tr></thead>
              <tbody>${p.priceHistory.map(ph => `<tr><td class="mono">${ph.date}</td>${role.canSeeCostMargin ? `<td class="mono">${ph.mfgPrice}</td><td class="mono">${ph.cvhCost}</td>` : ""}<td class="mono"><strong>${ph.sellingPrice}</strong></td></tr>`).join("")}</tbody>
            </table>
          </div>
        `,
        `<button class="btn btn-primary" onclick="CVH_APP.closeModal()">Close</button>`
      );
    } else if (type === "salesrep") {
      const r = CVH_DATA.salesReps.find(x => x.id === id);
      if (!r) return;
      const orders = CVH_DATA.orders.filter(o => o.salesRepId === r.id);
      openModal(
        `Salesperson Commission Ledger — ${r.name}`,
        `
          <p class="small mb-12">${r.type} &bull; ${r.email} &bull; <strong>Policy:</strong> ${r.commissionPolicy}</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Commission</th><th>Unlock Date</th><th>Status</th></tr></thead>
              <tbody>${orders.map(o => `<tr><td class="mono">${o.id}</td><td>${o.customerName}</td><td class="mono">$${o.commissionAmount.toLocaleString()}</td><td class="mono">${o.commissionUnlockDate}</td><td>${o.commissionStatus}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        `,
        `<button class="btn btn-primary" onclick="CVH_APP.closeModal()">Close</button>`,
        true
      );
    }
  }

  function switchRole(roleId) {
    state.currentRoleId = roleId;
    state.detail360 = null;
    if (!hasAccess(state.activePage)) {
      const firstAllowed = Object.keys(getCurrentRole().permissions).find(k => getCurrentRole().permissions[k].view);
      state.activePage = firstAllowed || "dashboard";
    }
    toast(`Switched role to: ${getCurrentRole().name}`);
    render();
  }

  function renderNav() {
    const groups = [
      {
        label: "Overview",
        items: [
          { key: "dashboard", label: "Dashboard", icon: "dashboard" },
          { key: "approvals", label: "COO Approvals", icon: "approvals", badge: CVH_DATA.approvalQueue.filter(a => a.status === "Pending Approval").length }
        ]
      },
      {
        label: "Order-to-Delivery Flow",
        items: [
          { key: "enquiries", label: "Customer Enquiries", step: 1 },
          { key: "costing", label: "Supplier Quotes & Costing", step: 2 },
          { key: "quotations", label: "Customer Quotations", step: 3 },
          { key: "orders", label: "Orders & Supplier POs", step: 4 },
          { key: "production-qc", label: "Production & QC", step: 5 },
          { key: "shipping", label: "Shipping & Port Docs", step: 6 },
          { key: "payments", label: "Payments & Commissions", step: 7 }
        ]
      },
      {
        label: "Setup & Records",
        items: [
          { key: "master-data", label: "Master Data", icon: "master" },
          { key: "reports", label: "Reports & Exports", icon: "enquiries" },
          { key: "comms-audit", label: "History & Audit Trail", icon: "audit" },
          { key: "admin-rbac", label: "Users, Roles & System", icon: "rbac" }
        ]
      }
    ];

    return groups.map(g => {
      const visibleItems = g.items.filter(it => hasAccess(it.key));
      if (!visibleItems.length) return "";
      return `
        <div class="nav-group">
          <div class="nav-group-label">${g.label}</div>
          ${visibleItems.map(it => `
            <button class="nav-item ${!state.detail360 && state.activePage === it.key ? "active" : ""}" onclick="CVH_APP.navigate('${it.key}')">
              <span class="nav-left">
                ${it.step ? `<span class="step-num">${it.step}</span>` : (CVH_ICONS[it.icon] || "")}
                <span class="label">${it.label}</span>
              </span>
              ${it.badge ? `<span class="nav-badge">${it.badge}</span>` : ""}
            </button>
          `).join("")}
        </div>
      `;
    }).join("");
  }

  function renderPage() {
    if (state.detail360 && state.detail360.type === "order") {
      return CVH_VIEWS_360.renderOrderDetail(state.detail360.id, state);
    }
    if (!hasAccess(state.activePage)) {
      return `<div class="banner banner-danger"><div>You do not have permission to view this page as <strong>${getCurrentRole().name}</strong>.</div></div>`;
    }
    switch (state.activePage) {
      case "dashboard": return CVH_VIEWS.renderDashboard(state);
      case "approvals": return CVH_VIEWS.renderApprovals(state);
      case "enquiries": return CVH_VIEWS.renderEnquiries(state);
      case "costing": return CVH_VIEWS.renderCosting(state);
      case "quotations": return CVH_VIEWS.renderQuotations(state);
      case "orders": return CVH_VIEWS.renderOrders(state);
      case "production-qc": return CVH_VIEWS.renderProductionQc(state);
      case "shipping": return CVH_VIEWS.renderShipping(state);
      case "payments": return CVH_VIEWS.renderPayments(state);
      case "master-data": return CVH_VIEWS.renderMasterData(state);
      case "reports": return CVH_VIEWS.renderReports(state);
      case "comms-audit": return CVH_VIEWS.renderCommsAudit(state);
      case "admin-rbac": return CVH_VIEWS.renderAdminRbac(state);
      default: return CVH_VIEWS.renderDashboard(state);
    }
  }

  function render() {
    evaluateAllCommissionMaturity();
    persistData();
    const app = document.getElementById("app");
    if (!state.loggedIn) {
      app.innerHTML = CVH_VIEWS.renderAuth(state);
      return;
    }

    const role = getCurrentRole();
    app.innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="sidebar-brand">
            <div class="brand-mark">
              <div class="brand-logo">CVH</div>
              <div>
                <div class="brand-title">CVH Enterprise</div>
                <div class="brand-sub">Order-to-Delivery ERP</div>
              </div>
            </div>
          </div>

          ${renderNav()}

          <div class="sidebar-footer">
            <div class="user-mini-card">
              <div class="avatar-circle">${role.initials}</div>
              <div style="min-width:0;">
                <div class="small" style="font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${role.userLabel}</div>
                <div class="small muted">${role.name}</div>
              </div>
            </div>
            <div class="flex-gap">
              <button class="btn btn-sm" style="flex:1;" onclick="CVH_APP.logout()">Sign Out</button>
            </div>
          </div>
        </aside>

        <div class="main-col">
          <header class="topbar">
            <div class="topbar-left">
              <div class="global-search">
                ${CVH_ICONS.search}
                <input placeholder="Search Order, Customer, Supplier, Product..." value="${state.globalSearch}" onkeydown="if(event.key==='Enter') CVH_APP.runGlobalSearch(this.value)" />
              </div>
            </div>

            <div class="topbar-right">
              <div class="role-switcher">
                <label>Role:</label>
                <select onchange="CVH_APP.switchRole(this.value)">
                  ${CVH_DATA.roles.map(r => `<option value="${r.id}" ${r.id === state.currentRoleId ? "selected" : ""}>${r.name}</option>`).join("")}
                </select>
              </div>
              <button class="btn btn-sm" onclick="CVH_APP.navigate('comms-audit'); CVH_APP.setCommsTab('notifications');">
                Alerts (${CVH_DATA.notifications.length})
              </button>
            </div>
          </header>

          <main class="content">
            ${renderPage()}
          </main>
        </div>
      </div>
    `;
  }

  // ---------- 360° Global Search Modal ----------
  function runGlobalSearch(q) {
    state.globalSearch = q;
    const term = q.trim().toLowerCase();
    if (!term) return;
    const matches = [];
    CVH_DATA.customers.filter(c => c.company.toLowerCase().includes(term) || c.id.toLowerCase().includes(term)).forEach(c => matches.push({ kind: "Customer 360°", label: c.company, sub: c.id, type: "customer", id: c.id }));
    CVH_DATA.suppliers.filter(s => s.name.toLowerCase().includes(term) || s.country.toLowerCase().includes(term)).forEach(s => matches.push({ kind: "Supplier 360°", label: s.name, sub: s.country, type: "supplier", id: s.id }));
    CVH_DATA.products.filter(p => p.name.toLowerCase().includes(term) || p.code.toLowerCase().includes(term)).forEach(p => matches.push({ kind: "Product 360°", label: p.name, sub: p.code, type: "product", id: p.id }));
    CVH_DATA.orders.filter(o => o.id.toLowerCase().includes(term) || o.customerPoNo.toLowerCase().includes(term)).forEach(o => matches.push({ kind: "Order 360°", label: o.id, sub: `${o.customerName} (${o.orderType})`, type: "order", id: o.id }));
    CVH_DATA.salesReps.filter(r => r.name.toLowerCase().includes(term)).forEach(r => matches.push({ kind: "Salesperson 360°", label: r.name, sub: "Order-Wise Commission", type: "salesrep", id: r.id }));

    openModal(
      `Search Results for "${q}"`,
      matches.length ? `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Type</th><th>Record</th><th>Details</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${matches.map(m => `<tr><td><span class="badge badge-blue">${m.kind.replace(" 360°", "")}</span></td><td><strong>${m.label}</strong></td><td class="small muted">${m.sub}</td><td class="right"><button class="btn btn-sm btn-primary" onclick="CVH_APP.closeModal(); ${m.type === "order" ? `CVH_APP.openOrderDetail('${m.id}')` : `CVH_APP.openMasterDetailModal('${m.type}', '${m.id}')`}">Open</button></td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      ` : `<div class="banner banner-warn"><div>No matching records found for "${q}".</div></div>`,
      `<button class="btn btn-primary" onclick="CVH_APP.closeModal()">Close</button>`
    );
  }

  // ---------- SOW 14-Module Traceability ----------
  function openSowMap() {
    openModal(
      "CVH Platform — 14 SOW Modules Traceability",
      `
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Module</th><th>Coverage</th><th>Open</th></tr></thead>
            <tbody>
              ${CVH_DATA.sowModules.map(m => `
                <tr><td class="mono"><strong>${m.id}</strong></td><td><strong>${m.name}</strong></td><td class="small muted">${m.note}</td><td><button class="btn btn-sm" onclick="CVH_APP.closeModal(); CVH_APP.navigate('${m.screen}')">Open</button></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `,
      `<button class="btn btn-primary" onclick="CVH_APP.closeModal()">Close</button>`,
      true
    );
  }

  // ---------- Custom Order Creation (with Salesperson, Commission %, Net 60 & Early-Pay %) ----------
  function openCreateOrderModal(quoteId) {
    const q = quoteId ? CVH_DATA.quotations.find(x => x.id === quoteId) : null;
    openModal(
      q ? `Convert Quotation ${q.id} to Custom Order` : "Create Custom Customer Order & Supplier PO",
      `
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">US Customer</label>
            <select id="ord-cust" class="select">
              ${CVH_DATA.customers.map(c => `<option value="${c.id}" ${q && q.customerId === c.id ? "selected" : ""}>${c.company}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Manufacturer (India / Pakistan / China)</label>
            <select id="ord-sup" class="select">
              ${CVH_DATA.suppliers.filter(s => s.status === "Active").map(s => `<option value="${s.id}">${s.name} (${s.country})</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Product</label>
            <select id="ord-prod" class="select">
              ${CVH_DATA.products.map(p => `<option value="${p.id}" ${q && q.productId === p.id ? "selected" : ""}>${p.code} — ${p.name}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Order Type</label>
            <select id="ord-type" class="select">
              <option ${q && q.orderType === "Direct Warehouse" ? "selected" : ""}>Direct Warehouse</option>
              <option ${q && q.orderType === "POE" ? "selected" : ""}>POE</option>
              <option ${q && q.orderType === "FOB" ? "selected" : ""}>FOB</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Quantity &amp; Total Selling Value (USD)</label>
            <div class="grid-2">
              <input id="ord-qty" class="input mono" type="number" value="${q ? q.qty : 3000}" />
              <input id="ord-val" class="input mono" type="number" value="${q ? q.totalSelling : 18600}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Salesperson (Who Brought the Order)</label>
            <select id="ord-rep" class="select">
              ${CVH_DATA.salesReps.map(r => `<option value="${r.id}" ${q && q.salesRepId === r.id ? "selected" : ""}>${r.name} (${r.type})</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Order-Wise Commission (Set per Order — % or Fixed $)</label>
            <div class="grid-2">
              <select id="ord-comm-type" class="select">
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
              <input id="ord-comm-val" class="input mono" type="number" step="0.1" value="3.5" placeholder="e.g., 3.5 or 1000" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Payment Term Days (Due Date &amp; Comm Maturity)</label>
            <input id="ord-term-days" class="input mono" type="number" value="60" />
          </div>
          <div class="form-group">
            <label class="form-label">Custom Early-Pay Discount (Type &amp; Value)</label>
            <div class="grid-2">
              <select id="ord-early-type" class="select">
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
              <input id="ord-early-val" class="input mono" type="number" step="0.1" value="1.0" placeholder="e.g., 1.5 or 500" />
            </div>
          </div>
        </div>
        <div class="banner banner-info" style="margin-bottom:0;">
          <div><strong>60-Day Commission Protection:</strong> Even if the customer pays early taking a custom % or fixed-amount Early-Pay Discount, the salesperson's commission remains locked until Day 60 (Order Date + Term Days).</div>
        </div>
      `,
      `<button class="btn btn-primary" onclick="CVH_APP.saveCustomOrder('${quoteId || ""}')">Create Order &amp; Auto-Generate Supplier PO</button>`,
      true
    );
  }

  function saveCustomOrder(quoteId) {
    const cust = CVH_DATA.customers.find(c => c.id === document.getElementById("ord-cust").value);
    const sup = CVH_DATA.suppliers.find(s => s.id === document.getElementById("ord-sup").value);
    const prod = CVH_DATA.products.find(p => p.id === document.getElementById("ord-prod").value);
    const rep = CVH_DATA.salesReps.find(r => r.id === document.getElementById("ord-rep").value);
    const orderType = document.getElementById("ord-type").value;
    const qty = Number(document.getElementById("ord-qty").value) || 1000;
    const val = Number(document.getElementById("ord-val").value) || 10000;
    const commType = document.getElementById("ord-comm-type").value;
    const commVal = parseFloat(document.getElementById("ord-comm-val").value) || 0;
    const termDays = parseInt(document.getElementById("ord-term-days").value, 10) || 60;
    const earlyType = document.getElementById("ord-early-type").value;
    const earlyVal = parseFloat(document.getElementById("ord-early-val").value) || 0;

    const newNum = 53 + CVH_DATA.orders.length;
    const id = `ORD-2026-0${newNum}`;
    const orderDate = CVH_DATA.systemDate;
    const dueDate = addDays(orderDate, termDays);
    const cutoffDate = addDays(orderDate, 15);
    const commPct = commType === "percent" ? commVal : 0;
    const commAmt = commType === "fixed" ? Math.round(commVal) : Math.round(val * (commVal / 100));

    CVH_DATA.orders.unshift({
      id,
      orderDate,
      customerPoNo: `CUST-PO-${newNum}0`,
      supplierPoNo: `CVH-SPO-2026-0${newNum}`,
      quotationId: quoteId || "DIRECT-ORDER",
      customerId: cust.id,
      customerName: cust.company,
      supplierId: sup.id,
      supplierName: sup.name,
      country: sup.country,
      productId: prod.id,
      item: prod.name,
      qty,
      orderType,
      shippingDest: orderType === "FOB" ? `${sup.city} Origin Port (Customer Pickup)` : cust.destinationType,
      status: "Pending COO Approval",
      locked: true,
      totalSelling: val,
      totalCvhCost: Math.round(val * 0.75),
      paymentTermsDays: termDays,
      dueDate,
      earlyPayDiscountType: earlyType,
      earlyPayDiscountValue: earlyVal,
      earlyPayCutoffDate: cutoffDate,
      paidEarly: false,
      earlyPayDiscountTaken: 0,
      paymentStatus: "Unpaid",
      paidAmount: 0,
      pendingAmount: val,
      dueAmount: 0,
      salesRepId: rep.id,
      salesRepName: rep.name,
      commissionType: commType,
      commissionPct: commPct,
      commissionAmount: commAmt,
      commissionUnlockDate: dueDate,
      commissionStatus: "Pending Customer Payment",
      commissionPaidDate: null,
      amendments: []
    });

    if (quoteId) {
      const q = CVH_DATA.quotations.find(x => x.id === quoteId);
      if (q) q.convertedOrderId = id;
    }

    CVH_DATA.approvalQueue.unshift({
      id: "APR-" + (905 + CVH_DATA.approvalQueue.length),
      stepType: "Supplier PO Release to Production",
      recordId: `CVH-SPO-2026-0${newNum}`,
      orderId: id,
      customerId: cust.id,
      customerName: cust.company,
      supplierId: sup.id,
      supplierName: sup.name,
      submittedBy: getCurrentRole().userLabel,
      submittedAt: `${orderDate} 14:40`,
      ageHours: 0,
      summary: `Release ${id} (${orderType}, $${val.toLocaleString()}) | Rep: ${rep.name} (${commPct}% = $${commAmt}, unlocks ${dueDate})`,
      attachments: [`CVH-SPO-2026-0${newNum}.pdf`],
      status: "Pending Approval",
      locked: true
    });

    recordHistory({
      category: "Approvals & Status",
      orderId: id,
      quotationId: quoteId || null,
      customerId: cust.id,
      supplierId: sup.id,
      productId: prod.id,
      salesRepId: rep.id,
      title: `Order ${id} Created (${orderType}) & Supplier PO Generated`,
      detail: `Selling $${val.toLocaleString()} (${qty.toLocaleString()} pcs). Terms: Net ${termDays}d (Early-Pay: ${formatEarlyPayOffer({ earlyPayDiscountType: earlyType, earlyPayDiscountValue: earlyVal })}). Rep: ${rep.name} (${commPct}% = $${commAmt}, unlocks ${dueDate}).`,
      files: [`CVH-SPO-2026-0${newNum}.pdf`],
      module: "M5",
      record: id,
      action: "CREATE",
      prevVal: quoteId || "Direct",
      newVal: `${id} (Pending COO Approval)`
    });

    closeModal();
    toast(`${id} created & sent to COO Approval.`);
    openOrderDetail(id);
  }

  // ---------- Record Payment w/ Custom Early-Pay (% or Fixed $) + 60-Day Commission Hold ----------
  function openRecordPaymentModal(preselectOrderId) {
    const unpaidOrders = CVH_DATA.orders.filter(o => o.paymentStatus !== "Paid");
    const list = unpaidOrders.length ? unpaidOrders : CVH_DATA.orders;
    const first = (preselectOrderId && CVH_DATA.orders.find(o => o.id === preselectOrderId)) || list[0];

    openModal(
      "Record Customer Payment (Custom Early-Pay % / Fixed $ & 60-Day Commission Check)",
      `
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Select Order</label>
            <select id="pay-ord" class="select" onchange="CVH_APP.onPayOrderChange()">
              ${list.map(o => `<option value="${o.id}" ${o.id === first.id ? "selected" : ""}>${o.id} — ${o.customerName} (Rem: $${(o.pendingAmount + o.dueAmount).toLocaleString()})</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Payment Received Date</label>
            <input id="pay-date" class="input" type="date" value="${CVH_DATA.systemDate}" onchange="CVH_APP.recalcPayModal()" />
          </div>
          <div class="form-group">
            <label class="form-label">Early-Pay Discount Mode</label>
            <select id="pay-early-mode" class="select" onchange="CVH_APP.recalcPayModal()">
              <option value="auto">Auto (Order Default: ${formatEarlyPayOffer(first)} if by cutoff)</option>
              <option value="percent">Custom Percentage (%)</option>
              <option value="fixed">Custom Fixed Amount ($)</option>
              <option value="none">No Early-Pay Discount</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Custom Discount Value (% or $)</label>
            <input id="pay-early-val" class="input mono" type="number" step="0.1" value="${first.earlyPayDiscountValue}" oninput="CVH_APP.recalcPayModal()" />
          </div>
          <div class="form-group">
            <label class="form-label">Gross Invoice Settlement (USD)</label>
            <input id="pay-gross" class="input mono" type="number" value="${first.pendingAmount + first.dueAmount}" oninput="CVH_APP.recalcPayModal()" />
          </div>
          <div class="form-group">
            <label class="form-label">Net Cash Received After Discount (USD)</label>
            <input id="pay-net" class="input mono" readonly value="" />
          </div>
          <div class="form-group" style="grid-column: span 2;">
            <label class="form-label">Payment Mode &amp; Reference</label>
            <input id="pay-ref" class="input" value="Wire Transfer — ACH-${Math.floor(100000 + Math.random() * 899999)}" />
          </div>
        </div>
        <div id="pay-preview-banner" class="banner banner-info" style="margin-bottom:0;"></div>
      `,
      `<button class="btn btn-primary" onclick="CVH_APP.savePayment()">Confirm Payment &amp; Update Commission Escrow</button>`
    );
    setTimeout(recalcPayModal, 0);
  }

  function onPayOrderChange() {
    const ord = CVH_DATA.orders.find(o => o.id === document.getElementById("pay-ord").value);
    if (!ord) return;
    document.getElementById("pay-gross").value = ord.pendingAmount + ord.dueAmount;
    document.getElementById("pay-early-val").value = ord.earlyPayDiscountValue;
    const autoOpt = document.querySelector("#pay-early-mode option[value='auto']");
    if (autoOpt) autoOpt.textContent = `Auto (Order Default: ${formatEarlyPayOffer(ord)} if by cutoff)`;
    recalcPayModal();
  }

  function getPayDiscountDetails(ord, payDate, mode, customVal, gross) {
    if (mode === "none") return { disc: 0, label: "Standard (No Discount)" };
    if (mode === "auto") {
      if (payDate > ord.earlyPayCutoffDate) return { disc: 0, label: "Past Early-Pay Cutoff (No Discount)" };
      const disc = calcEarlyPayDiscount(gross, ord.earlyPayDiscountType, ord.earlyPayDiscountValue);
      function renderOrderNextBtn(o) {
    if (!o) return "";
    if (o.status === "Pending COO Approval") {
      const apr = CVH_DATA.approvalQueue.find(a => (a.orderId === o.id || a.recordId === o.supplierPoNo) && a.status === "Pending Approval");
      return apr
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.openApprovalModal('${apr.id}')">Next: COO Approve PO &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('approvals')">Next: COO Queue &rarr;</button>`;
    }
    if (o.status === "Approved" || o.status === "In Production") {
      const p = CVH_DATA.productions.find(x => x.orderId === o.id);
      return p
        ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.submitQcToCoo('${p.id}')">Next: Submit Final QC &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('production-qc')">Next: Start Production/QC &rarr;</button>`;
    }
    if (o.status === "Under QC") {
      const apr = CVH_DATA.approvalQueue.find(a => a.orderId === o.id && a.stepType.includes("QC") && a.status === "Pending Approval");
      return apr
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.openApprovalModal('${apr.id}')">Next: COO Approve QC &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('production-qc')">Next: Complete QC &rarr;</button>`;
    }
    if (o.status === "Shipped" || o.status === "In Transit" || o.status === "Arrived") {
      const sh = CVH_DATA.shipments.find(x => x.orderId === o.id);
      return sh
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.recordPod('${sh.id}')">Next: Record POD &amp; Deliver &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('shipping')">Next: Track Delivery &rarr;</button>`;
    }
    if (o.paymentStatus !== "Paid") {
      return `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordPaymentModal('${o.id}')">Next: Record Payment &rarr;</button>`;
    }
    if (o.commissionStatus.startsWith("Eligible")) {
      return `<button class="btn btn-sm btn-approve" onclick="CVH_APP.releaseCommission('${o.id}')">Next: Release Commission &rarr;</button>`;
    }
    return `<span class="badge badge-success">Flow Complete</span>`;
  }

  return { disc, label: formatEarlyPayOffer(ord) };
    }
    const disc = calcEarlyPayDiscount(gross, mode, customVal);
    const label = mode === "fixed" ? `$${(Number(customVal) || 0).toLocaleString()} Fixed` : `${Number(customVal) || 0}%`;
    function renderOrderNextBtn(o) {
    if (!o) return "";
    if (o.status === "Pending COO Approval") {
      const apr = CVH_DATA.approvalQueue.find(a => (a.orderId === o.id || a.recordId === o.supplierPoNo) && a.status === "Pending Approval");
      return apr
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.openApprovalModal('${apr.id}')">Next: COO Approve PO &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('approvals')">Next: COO Queue &rarr;</button>`;
    }
    if (o.status === "Approved" || o.status === "In Production") {
      const p = CVH_DATA.productions.find(x => x.orderId === o.id);
      return p
        ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.submitQcToCoo('${p.id}')">Next: Submit Final QC &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('production-qc')">Next: Start Production/QC &rarr;</button>`;
    }
    if (o.status === "Under QC") {
      const apr = CVH_DATA.approvalQueue.find(a => a.orderId === o.id && a.stepType.includes("QC") && a.status === "Pending Approval");
      return apr
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.openApprovalModal('${apr.id}')">Next: COO Approve QC &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('production-qc')">Next: Complete QC &rarr;</button>`;
    }
    if (o.status === "Shipped" || o.status === "In Transit" || o.status === "Arrived") {
      const sh = CVH_DATA.shipments.find(x => x.orderId === o.id);
      return sh
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.recordPod('${sh.id}')">Next: Record POD &amp; Deliver &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('shipping')">Next: Track Delivery &rarr;</button>`;
    }
    if (o.paymentStatus !== "Paid") {
      return `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordPaymentModal('${o.id}')">Next: Record Payment &rarr;</button>`;
    }
    if (o.commissionStatus.startsWith("Eligible")) {
      return `<button class="btn btn-sm btn-approve" onclick="CVH_APP.releaseCommission('${o.id}')">Next: Release Commission &rarr;</button>`;
    }
    return `<span class="badge badge-success">Flow Complete</span>`;
  }

  return { disc, label };
  }

  function recalcPayModal() {
    const ord = CVH_DATA.orders.find(o => o.id === document.getElementById("pay-ord").value);
    if (!ord) return;
    const payDate = document.getElementById("pay-date").value;
    const mode = document.getElementById("pay-early-mode").value;
    const customVal = document.getElementById("pay-early-val").value;
    const gross = Number(document.getElementById("pay-gross").value) || 0;
    const { disc, label } = getPayDiscountDetails(ord, payDate, mode, customVal, gross);
    const net = Math.max(0, gross - disc);
    document.getElementById("pay-net").value = net;
    const daysLeft = daysBetween(CVH_DATA.systemDate, ord.commissionUnlockDate);
    document.getElementById("pay-preview-banner").innerHTML = `
      <div>
        <strong>Rebate &amp; 60-Day Commission Preview:</strong>
        ${disc > 0 ? `Customer receives <strong>${label} Early-Pay Discount (-$${disc.toLocaleString()})</strong> &rarr; Net Cash: <strong>$${net.toLocaleString()}</strong>.` : `Standard payment (no early-pay discount).`}
        <br>Salesperson <strong>${ord.salesRepName}</strong>'s commission ($${ord.commissionAmount.toLocaleString()}) ${daysLeft > 0 ? `will be <strong>HELD until ${ord.commissionUnlockDate}</strong> (${daysLeft} days remaining for 60-day maturity).` : `is eligible for immediate payout (60 days matured).`}
      </div>
    `;
  }

  function savePayment() {
    const ord = CVH_DATA.orders.find(o => o.id === document.getElementById("pay-ord").value);
    const payDate = document.getElementById("pay-date").value;
    const mode = document.getElementById("pay-early-mode").value;
    const customVal = document.getElementById("pay-early-val").value;
    const gross = Number(document.getElementById("pay-gross").value) || 0;
    const ref = document.getElementById("pay-ref").value;
    if (!ord || gross <= 0) return;

    const { disc, label } = getPayDiscountDetails(ord, payDate, mode, customVal, gross);
    const net = Math.max(0, gross - disc);

    ord.paidAmount += net;
    ord.earlyPayDiscountTaken += disc;
    if (disc > 0) {
      ord.paidEarly = true;
      if (mode === "percent" || mode === "fixed") {
        ord.earlyPayDiscountType = mode;
        ord.earlyPayDiscountValue = parseFloat(customVal) || 0;
      }
    }

    let remToClear = gross;
    if (ord.dueAmount > 0) {
      const d = Math.min(ord.dueAmount, remToClear);
      ord.dueAmount -= d;
      remToClear -= d;
    }
    ord.pendingAmount = Math.max(0, ord.pendingAmount - remToClear);
    ord.paymentStatus = (ord.pendingAmount + ord.dueAmount) <= 0 ? "Paid" : "Partially Paid";

    CVH_DATA.payments.unshift({
      id: "PAY-2026-" + (102 + CVH_DATA.payments.length),
      date: payDate,
      customerId: ord.customerId,
      customerName: ord.customerName,
      orderId: ord.id,
      invoiceAmount: gross,
      earlyPayDiscount: disc,
      amount: net,
      mode: "Wire Transfer",
      reference: ref,
      type: disc > 0 ? `Early Settlement (${label} Rebate)` : (ord.paymentStatus === "Paid" ? "Full Settlement" : "Partial Payment"),
      recordedBy: getCurrentRole().userLabel
    });

    evaluateAllCommissionMaturity();

    recordHistory({
      category: "Payments & Commission",
      orderId: ord.id,
      customerId: ord.customerId,
      supplierId: ord.supplierId,
      salesRepId: ord.salesRepId,
      title: disc > 0 ? `Early Payment Recorded (${label} Discount -$${disc})` : `Payment Recorded ($${net.toLocaleString()})`,
      detail: `Ref: ${ref}. Gross $${gross.toLocaleString()}, Discount -$${disc.toLocaleString()}, Net Cash +$${net.toLocaleString()}. Salesguy ${ord.salesRepName} commission status: ${ord.commissionStatus}.`,
      files: [`Receipt_${CVH_DATA.payments[0].id}.pdf`],
      module: "M10",
      record: ord.id,
      action: disc > 0 ? "EARLY_PAY + HOLD" : "PAYMENT",
      prevVal: "Receivable Open",
      newVal: `Cash +$${net.toLocaleString()} (Disc -$${disc}) | Comm: ${ord.commissionStatus}`
    });

    closeModal();
    toast(`Payment recorded. Commission status: ${ord.commissionStatus}`);
    render();
  }

  function advanceSystemDate(days) {
    const prevDate = CVH_DATA.systemDate;
    CVH_DATA.systemDate = addDays(CVH_DATA.systemDate, days);
    const beforeEligible = CVH_DATA.orders.filter(o => o.commissionStatus.startsWith("Eligible")).map(o => o.id);
    evaluateAllCommissionMaturity();
    CVH_DATA.orders.forEach(o => {
      if (o.commissionStatus.startsWith("Eligible") && !beforeEligible.includes(o.id)) {
        recordHistory({
          category: "Payments & Commission",
          orderId: o.id,
          title: `60-Day Term Matured — Commission $${o.commissionAmount.toLocaleString()} Unlocked`,
          detail: `Simulated date moved ${prevDate} -> ${CVH_DATA.systemDate}. ${o.salesRepName}'s commission is now Eligible for Payout.`,
          module: "M10",
          record: o.id,
          action: "MATURITY_UNLOCK",
          prevVal: "Held (<60d)",
          newVal: "Eligible for Payout"
        });
      }
    });
    persistData();
    toast(`Simulated Date advanced to ${CVH_DATA.systemDate}. 60-day matured commissions unlocked!`);
    render();
  }

  function resetSystemDate() {
    CVH_DATA.systemDate = "2026-12-14";
    evaluateAllCommissionMaturity();
    toast("Simulated Date reset to 2026-12-14.");
    render();
  }

  function releaseCommission(orderId) {
    const o = CVH_DATA.orders.find(x => x.id === orderId);
    if (!o) return;
    if (daysBetween(CVH_DATA.systemDate, o.commissionUnlockDate) > 0) {
      toast(`Blocked: 60-day term unlocks on ${o.commissionUnlockDate}.`);
      return;
    }
    o.commissionStatus = "Paid Out";
    o.commissionPaidDate = CVH_DATA.systemDate;
    recordHistory({
      category: "Payments & Commission",
      orderId: o.id,
      title: `Commission Payout Released ($${o.commissionAmount.toLocaleString()})`,
      detail: `Paid to ${o.salesRepName} after 60-day maturity (${o.commissionUnlockDate}).`,
      module: "M10",
      record: o.id,
      action: "COMM_PAYOUT",
      prevVal: "Eligible (60d Matured)",
      newVal: `Paid $${o.commissionAmount.toLocaleString()} to ${o.salesRepName}`
    });
    toast(`Released $${o.commissionAmount.toLocaleString()} commission payout to ${o.salesRepName}!`);
    render();
  }

  function openEditCommissionModal(orderId) {
    const o = CVH_DATA.orders.find(x => x.id === orderId);
    if (!o) return;
    openModal(
      `Customize Commission & Maturity — ${o.id}`,
      `
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Salesperson</label>
            <select id="ec-rep" class="select">${CVH_DATA.salesReps.map(r => `<option value="${r.id}" ${r.id === o.salesRepId ? "selected" : ""}>${r.name}</option>`).join("")}</select>
          </div>
          <div class="form-group">
            <label class="form-label">Order-Wise Commission Type</label>
            <select id="ec-comm-type" class="select">
              <option value="percent" ${o.commissionType !== "fixed" ? "selected" : ""}>Percentage (%)</option>
              <option value="fixed" ${o.commissionType === "fixed" ? "selected" : ""}>Fixed Amount ($)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Order-Wise Commission Value (% or $)</label>
            <input id="ec-pct" class="input mono" type="number" step="0.1" value="${o.commissionType === "fixed" ? o.commissionAmount : o.commissionPct}" />
          </div>
          <div class="form-group">
            <label class="form-label">Maturity Days (Default 60)</label>
            <input id="ec-days" class="input mono" type="number" value="${o.paymentTermsDays}" />
          </div>
          <div class="form-group">
            <label class="form-label">Early-Pay Discount Type</label>
            <select id="ec-early-type" class="select">
              <option value="percent" ${o.earlyPayDiscountType === "percent" ? "selected" : ""}>Percentage (%)</option>
              <option value="fixed" ${o.earlyPayDiscountType === "fixed" ? "selected" : ""}>Fixed Amount ($)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Early-Pay Discount Value (% or $)</label>
            <input id="ec-early-val" class="input mono" type="number" step="0.1" value="${o.earlyPayDiscountValue}" />
          </div>
        </div>
      `,
      `<button class="btn btn-primary" onclick="CVH_APP.saveEditCommission('${o.id}')">Save Custom Terms</button>`
    );
  }

  function saveEditCommission(orderId) {
    const o = CVH_DATA.orders.find(x => x.id === orderId);
    const rep = CVH_DATA.salesReps.find(r => r.id === document.getElementById("ec-rep").value);
    const commType = document.getElementById("ec-comm-type").value;
    const val = parseFloat(document.getElementById("ec-pct").value) || 0;
    const days = parseInt(document.getElementById("ec-days").value, 10) || 60;
    const earlyType = document.getElementById("ec-early-type").value;
    const earlyVal = parseFloat(document.getElementById("ec-early-val").value) || 0;
    o.salesRepId = rep.id;
    o.salesRepName = rep.name;
    o.commissionType = commType;
    o.commissionPct = commType === "percent" ? val : 0;
    o.commissionAmount = commType === "fixed" ? Math.round(val) : Math.round(o.totalSelling * (val / 100));
    o.paymentTermsDays = days;
    o.earlyPayDiscountType = earlyType;
    o.earlyPayDiscountValue = earlyVal;
    o.dueDate = addDays(o.orderDate, days);
    o.commissionUnlockDate = o.dueDate;
    evaluateAllCommissionMaturity();
    const commLabel = commType === "fixed" ? `$${o.commissionAmount} Fixed` : `${val}% = $${o.commissionAmount}`;
    recordHistory({
      category: "Payments & Commission",
      orderId: o.id,
      title: `Order-Wise Commission & Payment Terms Customized`,
      detail: `Rep: ${rep.name} (${commLabel}), Term: ${days}d (Unlock ${o.dueDate}), Early-Pay: ${formatEarlyPayOffer(o)}.`,
      module: "M10",
      record: o.id,
      action: "UPDATE_TERMS",
      prevVal: "Previous Terms",
      newVal: `${commLabel} / ${days}d / ${formatEarlyPayOffer(o)}`
    });
    closeModal();
    toast(`Updated custom commission & ${days}-day maturity for ${o.id}.`);
    render();
  }

  function openOrderStatusModal(orderId) {
    const o = CVH_DATA.orders.find(x => x.id === orderId);
    if (!o) return;
    const statuses = ["Draft", "Pending COO Approval", "Edit Required", "Approved", "In Production", "Under QC", "Shipped", "In Transit", "Arrived", "Delivered", "Closed"];
    openModal(
      `Update Lifecycle Status — ${o.id}`,
      `
        <div class="form-group">
          <label class="form-label">New Order Status (Current: ${o.status})</label>
          <select id="ost-val" class="select">${statuses.map(st => `<option value="${st}" ${st === o.status ? "selected" : ""}>${st}</option>`).join("")}</select>
        </div>
        <div class="form-group">
          <label class="form-label">Status Change Notes (Saved to First-to-Last History)</label>
          <textarea id="ost-note" class="textarea" placeholder="Reason or milestone note..."></textarea>
        </div>
      `,
      `<button class="btn btn-primary" onclick="CVH_APP.saveOrderStatus('${o.id}')">Save Status &amp; Log History</button>`
    );
  }

  function saveOrderStatus(orderId) {
    const o = CVH_DATA.orders.find(x => x.id === orderId);
    if (!o) return;
    const prev = o.status;
    const next = document.getElementById("ost-val").value;
    const note = document.getElementById("ost-note").value.trim() || "Lifecycle milestone updated.";
    o.status = next;
    o.locked = next === "Pending COO Approval";
    recordHistory({
      category: "Approvals & Status",
      orderId: o.id,
      title: `Order Status Changed: ${prev} → ${next}`,
      detail: note,
      module: "M5",
      record: o.id,
      action: "STATUS_CHANGE",
      prevVal: prev,
      newVal: next
    });
    closeModal();
    toast(`${o.id} status updated to ${next} and saved to history.`);
    render();
  }

  // ---------- COO Approval Modal ----------
  function openApprovalModal(aprId) {
    const item = CVH_DATA.approvalQueue.find(a => a.id === aprId);
    if (!item) return;
    const role = getCurrentRole();
    openModal(
      `COO Review — ${item.stepType} (${item.recordId})`,
      `
        <div class="banner banner-warn"><div><strong>Record Lock:</strong> Locked while awaiting COO decision. Rejection allows Add/Edit of this record only.</div></div>
        <div class="grid-2 mb-12">
          <div><span class="small muted">Customer</span><br><strong>${item.customerName}</strong></div>
          <div><span class="small muted">Supplier</span><br><strong>${item.supplierName}</strong></div>
          <div><span class="small muted">Submitted By</span><br>${item.submittedBy} (${item.submittedAt})</div>
          <div><span class="small muted">Status</span><br><span class="badge badge-warn">${item.status}</span></div>
        </div>
        <div class="card" style="background:var(--bg-canvas);">${item.summary}</div>
        <div class="flex-gap mb-12">${item.attachments.map(f => `<span class="badge mono">${f}</span>`).join("")}</div>
        <div class="form-group">
          <label class="form-label">COO Remarks (Required if Rejecting)</label>
          <textarea id="coo-remarks" class="textarea" placeholder="Enter approval note or rejection remarks..."></textarea>
        </div>
      `,
      role.canApproveReject
        ? `<button class="btn btn-reject" onclick="CVH_APP.decideApproval('${item.id}','Rejected')">Reject (Edit Only)</button><button class="btn btn-approve" onclick="CVH_APP.decideApproval('${item.id}','Approved')">Approve &amp; Advance</button>`
        : `<span class="small muted">Switch Role to <strong>COO</strong> in topbar to Approve/Reject.</span>`
    );
  }

  function ensureProductionForOrder(o) {
    if (!o) return null;
    let p = CVH_DATA.productions.find(x => x.orderId === o.id);
    if (!p) {
      const sup = CVH_DATA.suppliers.find(s => s.id === o.supplierId);
      const pid = "PROD-" + o.id.replace("ORD-", "");
      p = {
        id: pid,
        orderId: o.id,
        customerId: o.customerId,
        customerName: o.customerName,
        supplierId: o.supplierId,
        supplierName: o.supplierName,
        location: sup ? `${sup.city}, ${sup.country}` : o.country,
        expectedCompletion: addDays(CVH_DATA.systemDate, 25),
        status: "In Production (PO Released)",
        delayFlag: false,
        assignedInspectorId: "USR-05",
        assignedInspector: "Imran Khan",
        inspectionStage: "In-Line Inspection",
        qcResult: "In Progress",
        cooQcStatus: "Not Submitted",
        checklist: [{ param: "Raw Material & Pre-Production Spec Check", status: "Pass", note: "Verified against tech pack" }],
        images: [`${pid}_Line_Start.jpg`]
      };
      CVH_DATA.productions.unshift(p);
    }
    return p;
  }

  function ensureShipmentAndClearanceForOrder(o) {
    if (!o) return null;
    let s = CVH_DATA.shipments.find(x => x.orderId === o.id);
    if (!s) {
      const sid = "SHP-" + o.id.replace("ORD-", "");
      const isFob = o.orderType === "FOB";
      s = {
        id: sid,
        orderId: o.id,
        orderType: o.orderType,
        customerId: o.customerId,
        customerName: o.customerName,
        carrier: isFob ? "Customer Nominated Forwarder" : "Maersk Line",
        shipmentRef: `${sid} / BL-PENDING`,
        originPort: o.country === "India" ? "Mundra Port, India" : o.country === "Pakistan" ? "Port Qasim, Pakistan" : "Ningbo Port, China",
        destinationPort: isFob ? `Origin Handover (${o.country})` : (o.orderType === "POE" ? "Port of Savannah, US" : "Port of Los Angeles, US"),
        orderPlacedDate: o.orderDate,
        expectedArrivalUs: isFob ? "N/A (FOB Origin Pickup)" : addDays(CVH_DATA.systemDate, 22),
        previousEta: addDays(CVH_DATA.systemDate, 22),
        etaChangedAlert: false,
        currentLocation: isFob ? "Origin Port CFS — Ready for Customer Trucking" : "Departed Origin Port (In Transit)",
        status: isFob ? "Ready for FOB Customer Pickup" : "In Transit",
        truckingInfo: {
          provider: o.orderType === "Direct Warehouse" ? "CVH Dedicated Drayage & Trucking LLC" : "Customer Own Trucking",
          pickupDate: "Scheduled",
          deliveryDate: "Pending",
          podStatus: "Pending Delivery / Handover"
        },
        timeline: [
          { date: CVH_DATA.systemDate, location: "Origin Port", note: "COO approved Final QC; shipment dispatched & clearance initialized." }
        ]
      };
      CVH_DATA.shipments.unshift(s);
    }

    let c = CVH_DATA.clearanceRecords.find(x => x.orderId === o.id);
    if (!c) {
      const docs = o.orderType === "FOB"
        ? [
            { type: "Packing List", status: "Received", version: "v1", file: `PL_${o.id}.pdf`, superseded: null },
            { type: "Commercial Invoice", status: "Received", version: "v1", file: `CI_${o.id}.pdf`, superseded: null },
            { type: "FOB Origin Handover Receipt", status: "Pending", version: "-", file: null, superseded: null }
          ]
        : [
            { type: "Bill of Lading", status: "Received", version: "v1", file: `BL_${o.id}.pdf`, superseded: null },
            { type: "Packing List", status: "Received", version: "v1", file: `PL_${o.id}.pdf`, superseded: null },
            { type: "Commercial Invoice", status: "Received", version: "v1", file: `CI_${o.id}.pdf`, superseded: null },
            { type: "Entry Sheet", status: "Pending", version: "-", file: null, superseded: null },
            { type: "Arrival Note", status: "Pending", version: "-", file: null, superseded: null },
            ...(o.orderType === "Direct Warehouse" ? [{ type: "Delivery Note (POD)", status: "Pending", version: "-", file: null, superseded: null }] : [])
          ];
      c = {
        orderId: o.id,
        shipmentId: s.id,
        orderType: o.orderType,
        customerId: o.customerId,
        customerName: o.customerName,
        clearanceStatus: o.orderType === "FOB" ? "FOB Origin Docs Preparing" : "In Transit — Pre-Clearance Docs Open",
        clearanceCharges: o.orderType === "FOB" ? "$0.00" : "$1,250.00",
        requiredDocs: docs
      };
      CVH_DATA.clearanceRecords.unshift(c);
    }
    return s;
  }

  function decideApproval(aprId, decision) {
    const item = CVH_DATA.approvalQueue.find(a => a.id === aprId);
    if (!item) return;
    const remarksEl = document.getElementById("coo-remarks");
    const remarks = (remarksEl ? remarksEl.value.trim() : "") || (decision === "Approved" ? "Approved by COO." : "Please revise and resubmit.");
    if (decision === "Rejected" && !(remarksEl && remarksEl.value.trim())) {
      toast("Please enter remarks before rejecting.");
      return;
    }
    const isApproved = decision === "Approved";
    item.status = isApproved ? "Approved" : "Rejected (Edit Required)";
    item.locked = false;

    // Cascade decision automatically to downstream module records!
    if (item.recordId.startsWith("QTN")) {
      const q = CVH_DATA.quotations.find(x => x.id === item.recordId);
      if (q) {
        q.cooStatus = isApproved ? "Approved" : "Edit Required";
        q.locked = false;
        if (!isApproved) q.cooRemarks = remarks;
        else q.customerDecision = q.sentToCustomer ? q.customerDecision : "Ready to Email Customer";
      }
    } else if (item.recordId.startsWith("SRC")) {
      const sc = CVH_DATA.newItemSourcing.find(x => x.id === item.recordId);
      if (sc) sc.cooSupplierStatus = isApproved ? "Confirmed by COO" : "Rejected (Re-Select Supplier)";
    } else if (item.recordId.startsWith("CVH-SPO") || item.stepType.includes("Supplier PO")) {
      const ord = CVH_DATA.orders.find(o => o.id === item.orderId || o.supplierPoNo === item.recordId);
      if (ord) {
        ord.locked = false;
        ord.status = isApproved ? "In Production" : "Edit Required";
        if (isApproved) ensureProductionForOrder(ord);
      }
    } else if (item.recordId.startsWith("QC") || item.stepType.includes("QC Inspection")) {
      const prod = CVH_DATA.productions.find(p => p.orderId === item.orderId || ("QC-" + p.id.replace("PROD-", "")) === item.recordId);
      if (prod) {
        prod.cooQcStatus = isApproved ? "Approved" : "Rejected (Edit Required)";
        if (isApproved) prod.status = "QC Approved — Shipped";
      }
      const ord = CVH_DATA.orders.find(o => o.id === (prod ? prod.orderId : item.orderId));
      if (ord) {
        ord.locked = false;
        ord.status = isApproved ? "Shipped" : "Under QC";
        if (isApproved) ensureShipmentAndClearanceForOrder(ord);
      }
    }

    CVH_DATA.approvalHistory.unshift({ time: nowStamp().slice(0, 16), recordId: item.recordId, step: item.stepType, submittedBy: item.submittedBy, decidedBy: "Vikram Patel (COO)", decision: item.status, remarks });
    recordHistory({
      category: "Approvals & Status",
      orderId: item.orderId || null,
      quotationId: item.recordId.startsWith("QTN") ? item.recordId : null,
      customerId: item.customerId || null,
      supplierId: item.supplierId || null,
      title: `COO ${item.status}: ${item.stepType} (${item.recordId})`,
      detail: `COO Remarks: ${remarks}`,
      files: item.attachments || [],
      module: "M6",
      record: item.recordId,
      action: isApproved ? "APPROVE" : "REJECT",
      prevVal: "Pending Approval",
      newVal: `${item.status} — ${remarks}`
    });
    closeModal();
    toast(`${item.recordId} ${item.status} — downstream workflow updated.`);
    render();
  }

  // ---------- Printable Docs ----------
  function openPrintableDoc(type, id) {
    let title = "";
    let body = "";
    if (type === "quotation") {
      const q = CVH_DATA.quotations.find(x => x.id === id) || CVH_DATA.quotations[0];
      title = `Quotation — ${q.id} (${q.version})`;
      body = `<div class="print-sheet"><div class="flex-between mb-12"><div><h2>CVH QUOTATION</h2><div class="small muted">${q.id} (${q.version})</div></div><div class="small" style="text-align:right;">Order Type: <strong>${q.orderType}</strong><br>Valid: ${q.validity}</div></div><p class="mb-12"><strong>Customer:</strong> ${q.customerName}<br><strong>Terms:</strong> ${q.terms}</p><div class="table-wrap"><table><thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead><tbody><tr><td>${q.item}</td><td class="mono">${q.qty.toLocaleString()}</td><td class="mono">$${q.sellingUnitPrice.toFixed(2)}</td><td class="mono"><strong>$${q.totalSelling.toLocaleString()}</strong></td></tr></tbody></table></div></div>`;
    } else if (type === "po") {
      const o = CVH_DATA.orders.find(x => x.id === id) || CVH_DATA.orders[0];
      title = `Supplier Purchase Order — ${o.supplierPoNo}`;
      body = `<div class="print-sheet"><div class="flex-between mb-12"><div><h2>SUPPLIER PURCHASE ORDER</h2><div class="small muted">${o.supplierPoNo} | Order ${o.id}</div></div><div class="small" style="text-align:right;">Type: <strong>${o.orderType}</strong></div></div><p class="mb-12"><strong>Supplier:</strong> ${o.supplierName} (${o.country})<br><strong>Destination:</strong> ${o.shippingDest}</p><div class="table-wrap"><table><thead><tr><th>Item</th><th>Qty</th><th>Status</th></tr></thead><tbody><tr><td>${o.item}</td><td class="mono">${o.qty.toLocaleString()}</td><td>${o.status}</td></tr></tbody></table></div></div>`;
    } else if (type === "commission") {
      const rep = CVH_DATA.salesReps.find(r => r.id === id) || CVH_DATA.salesReps[0];
      const ro = CVH_DATA.orders.filter(o => o.salesRepId === rep.id);
      title = `Commission Statement — ${rep.name}`;
      body = `<div class="print-sheet"><h2>SALESPERSON COMMISSION STATEMENT</h2><p class="small muted mb-12">${rep.name} (${rep.type}) &bull; 60-Day Maturity Rule Applied</p><div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th>Unlock Date</th><th>Commission</th><th>Status</th></tr></thead><tbody>${ro.map(o => `<tr><td class="mono">${o.id}</td><td>${o.customerName}</td><td>${o.paymentStatus}</td><td class="mono">${o.commissionUnlockDate}</td><td class="mono">$${o.commissionAmount}</td><td>${o.commissionStatus}</td></tr>`).join("")}</tbody></table></div></div>`;
    } else {
      const c = CVH_DATA.customers.find(x => x.id === id) || CVH_DATA.customers[0];
      const co = CVH_DATA.orders.filter(o => o.customerId === c.id);
      title = `Customer Statement of Account — ${c.company}`;
      body = `<div class="print-sheet"><h2>STATEMENT OF ACCOUNT</h2><p class="mb-12"><strong>${c.company}</strong> &bull; ${c.paymentTerms}</p><div class="table-wrap"><table><thead><tr><th>Order</th><th>Due Date</th><th>Invoice</th><th>Rebate</th><th>Paid</th><th>Pending/Due</th></tr></thead><tbody>${co.map(o => `<tr><td class="mono">${o.id}</td><td class="mono">${o.dueDate}</td><td class="mono">$${o.totalSelling.toLocaleString()}</td><td class="mono">-$${o.earlyPayDiscountTaken}</td><td class="mono">$${o.paidAmount.toLocaleString()}</td><td class="mono">$${(o.pendingAmount + o.dueAmount).toLocaleString()}</td></tr>`).join("")}</tbody></table></div></div>`;
    }
    openModal(title, body, `<button class="btn" onclick="window.print()">Print / Save PDF</button><button class="btn btn-primary" onclick="CVH_APP.closeModal()">Close</button>`, true);
  }

  // ---------- Master Data & Operations Custom Modals ----------
  function openMasterCreateModal(tab) {
    if (tab === "salesreps" || tab === "salesrep") {
      openModal(
        "Add New Salesperson / Broker",
        `<div class="banner banner-info"><div><strong>Order-Wise Commission:</strong> Commission is NOT pre-fixed on a salesperson. You set custom % or Fixed $ per order.</div></div>
         <div class="grid-2">
          <div class="form-group"><label class="form-label">Full Name</label><input id="md-rep-name" class="input" placeholder="e.g., Jordan Vance" /></div>
          <div class="form-group"><label class="form-label">Type</label><input id="md-rep-type" class="input" value="External Sales Partner" /></div>
          <div class="form-group" style="grid-column: span 2;"><label class="form-label">Email</label><input id="md-rep-email" class="input" placeholder="rep@partner.com" /></div>
        </div>`,
        `<button class="btn btn-primary" onclick="CVH_APP.saveNewSalesRep()">Save Salesperson</button>`
      );
      return;
    }
    openModal(
      `Add New ${tab === "suppliers" ? "Manufacturer" : tab === "customers" ? "US Customer" : "Product"}`,
      `<div class="banner banner-info"><div>Duplicate check runs automatically on save (Module 2D).</div></div>
       <div class="grid-2">
         <div class="form-group"><label class="form-label">Name / Company / Product Title</label><input id="md-new-name" class="input" placeholder="Enter name..." /></div>
         <div class="form-group"><label class="form-label">${tab === "suppliers" ? "Country (India/Pakistan/China)" : tab === "customers" ? "Payment Term Days (e.g. 60)" : "Item Code"}</label><input id="md-new-sub" class="input" value="${tab === "suppliers" ? "India" : tab === "customers" ? "60" : "CVH-NEW-01"}" /></div>
         ${tab === "customers" ? `
           <div class="form-group"><label class="form-label">Early-Pay Discount Type</label><select id="md-cust-ep-type" class="select"><option value="percent">Percentage (%)</option><option value="fixed">Fixed Amount ($)</option></select></div>
           <div class="form-group"><label class="form-label">Early-Pay Discount Value (% or $)</label><input id="md-cust-ep-val" class="input mono" type="number" step="0.1" value="1.5" /></div>
         ` : ""}
       </div>`,
      `<button class="btn btn-primary" onclick="CVH_APP.saveMasterRecord('${tab}')">Save Record</button>`
    );
  }

  function saveNewSalesRep() {
    const name = document.getElementById("md-rep-name").value.trim();
    if (!name) return;
    CVH_DATA.salesReps.push({
      id: "REP-0" + (CVH_DATA.salesReps.length + 1),
      name,
      type: document.getElementById("md-rep-type").value,
      email: document.getElementById("md-rep-email").value || "sales@cvh-platform.com",
      phone: "+1 310-555-0199",
      commissionPolicy: "Order-Wise (% or Fixed $ — decided per order; unlocks after 60-day term)",
      status: "Active"
    });
    closeModal();
    toast(`Salesperson ${name} added.`);
    render();
  }

  function saveMasterRecord(tab) {
    const name = document.getElementById("md-new-name").value.trim();
    const sub = document.getElementById("md-new-sub").value.trim();
    if (!name) return;
    if (tab === "suppliers") {
      CVH_DATA.suppliers.unshift({ id: "SUP-NEW-" + (CVH_DATA.suppliers.length + 1), name, country: sub || "India", city: "Manufacturing Hub", address: "Industrial Zone", contacts: "Primary Contact", categories: ["Textiles"], status: "Active", usedInTransactions: false, orderCount: 0, qcPassRate: "100%", avgLeadDays: 30, docs: ["Onboarding.pdf"], qcHistory: "New Supplier" });
    } else if (tab === "customers") {
      const termDays = parseInt(sub, 10) || 60;
      const epType = document.getElementById("md-cust-ep-type").value;
      const epVal = parseFloat(document.getElementById("md-cust-ep-val").value) || 0;
      const epLabel = epType === "fixed" ? `$${epVal} Fixed` : `${epVal}%`;
      CVH_DATA.customers.unshift({ id: "CUS-US-0" + (CVH_DATA.customers.length + 1), company: name, contacts: "Buyer Contact", address: "USA", destinationType: "Port of LA (POE)", paymentTerms: `Net ${termDays} Days (Early-Pay: ${epLabel} within 15 days)`, defaultTermDays: termDays, defaultEarlyPayType: epType, defaultEarlyPayValue: epVal, assignedRepId: "REP-01" });
    } else {
      CVH_DATA.products.unshift({ id: "PRD-" + (1001 + CVH_DATA.products.length), code: sub, name, description: "Custom CVH product specification", specs: "Standard Export Spec", supplierId: "SUP-IN-01", supplierName: "Arvind Home Textiles Pvt. Ltd.", status: "Active", usedInTransactions: false, files: ["Spec.pdf"], priceHistory: [{ date: CVH_DATA.systemDate, mfgPrice: "$5.00", cvhCost: "$6.50", sellingPrice: "$8.50" }] });
    }
    closeModal();
    toast(`${name} saved to Master Data (no duplicates found).`);
    render();
  }

  function openNewEnquiryModal(preCustId) {
    openModal(
      "Record New Customer Enquiry",
      `
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Channel</label><select id="enq-ch" class="select"><option>Email</option><option>Direct Communication</option></select></div>
          <div class="form-group"><label class="form-label">Customer</label><select id="enq-cust" class="select">${CVH_DATA.customers.map(c => `<option value="${c.id}" ${preCustId === c.id ? "selected" : ""}>${c.company}</option>`).join("")}</select></div>
          <div class="form-group"><label class="form-label">Salesperson</label><select id="enq-rep" class="select">${CVH_DATA.salesReps.map(r => `<option value="${r.id}">${r.name}</option>`).join("")}</select></div>
          <div class="form-group"><label class="form-label">Product Check</label><select id="enq-mode" class="select"><option value="existing">Existing Item &rarr; Auto Quote</option><option value="new">New Item &rarr; Route to Module 4</option></select></div>
          <div class="form-group"><label class="form-label">Item Summary</label><input id="enq-item" class="input" value="Luxury Hotel Microfiber Robe — 2,000 pcs" /></div>
          <div class="form-group"><label class="form-label">Order Type</label><select id="enq-otype" class="select"><option>POE</option><option>FOB</option><option>Direct Warehouse</option></select></div>
        </div>
      `,
      `<button class="btn btn-primary" onclick="CVH_APP.saveNewEnquiry()">Save Enquiry</button>`
    );
  }

  function saveNewEnquiry() {
    const cust = CVH_DATA.customers.find(c => c.id === document.getElementById("enq-cust").value);
    const rep = CVH_DATA.salesReps.find(r => r.id === document.getElementById("enq-rep").value);
    const isNew = document.getElementById("enq-mode").value === "new";
    const enqId = "ENQ-2026-09" + (CVH_DATA.enquiries.length + 1);
    const summary = document.getElementById("enq-item").value;
    const otype = document.getElementById("enq-otype").value;
    CVH_DATA.enquiries.unshift({
      id: enqId,
      date: CVH_DATA.systemDate,
      channel: document.getElementById("enq-ch").value,
      customerId: cust.id,
      customerName: cust.company,
      salesRepId: rep.id,
      salesRepName: rep.name,
      itemSummary: summary,
      isNewItem: isNew,
      matchedProductId: isNew ? null : "PRD-1001",
      qty: 2000,
      requiredDate: "2027-03-01",
      orderType: otype,
      attachment: "Customer_Enquiry.eml",
      designFile: "Design_Reference.pdf",
      status: isNew ? "Routed to Supplier Selection (M4)" : "Ready for Quotation"
    });
    recordHistory({
      category: "Enquiry & Quote",
      enquiryId: enqId,
      customerId: cust.id,
      salesRepId: rep.id,
      title: `Customer Enquiry Recorded (${enqId})`,
      detail: `${summary} (${otype}). Product check: ${isNew ? "New Item -> Module 4" : "Existing Item"}.`,
      files: ["Customer_Enquiry.eml", "Design_Reference.pdf"],
      module: "M3",
      record: enqId,
      action: "CREATE",
      prevVal: "—",
      newVal: `${summary} (${otype})`
    });
    closeModal();
    toast("Enquiry recorded & saved to history.");
    navigate("enquiries");
  }

  function createQuoteFromEnquiry(enqId) {
    const e = CVH_DATA.enquiries.find(x => x.id === enqId);
    if (!e) return;
    const newId = "QTN-2026-014" + (CVH_DATA.quotations.length + 1);
    CVH_DATA.quotations.unshift({
      id: newId,
      enquiryId: e.id,
      version: "v1",
      versions: [`v1 (${CVH_DATA.systemDate}): Prepared from Product Master`],
      customerId: e.customerId,
      customerName: e.customerName,
      salesRepId: e.salesRepId,
      salesRepName: e.salesRepName,
      productId: e.matchedProductId || "PRD-1001",
      item: e.itemSummary,
      qty: e.qty,
      orderType: e.orderType,
      mfgUnitPrice: 2.90,
      cvhUnitCost: 4.15,
      marginPct: 25.0,
      sellingUnitPrice: 5.60,
      totalSelling: e.qty * 5.60,
      validity: "2027-01-31",
      terms: "Net 60 Days (Custom Early-Pay Terms)",
      cooStatus: "Pending COO Approval",
      locked: true,
      sentToCustomer: false,
      customerDecision: "Awaiting COO Approval",
      customerReason: "",
      convertedOrderId: null
    });
    CVH_DATA.approvalQueue.unshift({
      id: "APR-" + (905 + CVH_DATA.approvalQueue.length),
      stepType: "Quotation Pre-Send",
      recordId: newId,
      customerId: e.customerId,
      customerName: e.customerName,
      supplierId: "SUP-IN-01",
      supplierName: "Existing Product Master",
      submittedBy: getCurrentRole().userLabel,
      submittedAt: nowStamp().slice(0, 16),
      ageHours: 0,
      summary: `${e.itemSummary} (${e.orderType}) — Total $${(e.qty * 5.60).toLocaleString()} awaiting COO approval before customer email.`,
      attachments: [`${newId}_v1.pdf`],
      status: "Pending Approval",
      locked: true
    });
    recordHistory({
      category: "Enquiry & Quote",
      enquiryId: e.id,
      quotationId: newId,
      customerId: e.customerId,
      salesRepId: e.salesRepId,
      title: `Quotation ${newId} (v1) Created & Submitted to COO`,
      detail: `Prepared quote for ${e.itemSummary} ($${(e.qty * 5.60).toLocaleString()}); locked pending COO approval.`,
      files: [`${newId}_v1.pdf`],
      module: "M3",
      record: newId,
      action: "CREATE",
      prevVal: e.id,
      newVal: `${newId} v1 (Pending COO Approval)`
    });
    navigate("quotations");
    toast(`Quotation ${newId} created & sent to COO Approval Queue.`);
  }

  function openSourcingForEnquiry(enqId) {
    let sc = CVH_DATA.newItemSourcing.find(s => s.enquiryId === enqId);
    if (!sc) {
      const e = CVH_DATA.enquiries.find(x => x.id === enqId);
      if (e) {
        sc = {
          id: "SRC-2026-0" + (19 + CVH_DATA.newItemSourcing.length),
          enquiryId: e.id,
          itemName: e.itemSummary,
          customerId: e.customerId,
          customerName: e.customerName,
          qty: e.qty,
          orderType: e.orderType,
          sentToAllSuppliers: false,
          selectedSupplierId: null,
          cooSupplierStatus: "Awaiting All-Supplier Quotes",
          manufacturerQuotes: [],
          costingSheet: {
            localCurrency: "INR",
            exchangeRate: CVH_DATA.fxRates.INR,
            localMfgPrice: 450,
            mfgPriceUsd: Number((450 / CVH_DATA.fxRates.INR).toFixed(2)),
            oceanFreightUsd: 1.10,
            customsDutyUsd: 0.85,
            portClearanceUsd: 0.35,
            usTruckingUsd: e.orderType === "Direct Warehouse" ? 0.50 : 0.00,
            totalCvhCostUsd: Number((450 / CVH_DATA.fxRates.INR + 2.30).toFixed(2)),
            defaultMarginPct: 22.0,
            appliedMarginPct: 24.0,
            sellingPriceUsd: Number(((450 / CVH_DATA.fxRates.INR + 2.30) / 0.76).toFixed(2))
          }
        };
        CVH_DATA.newItemSourcing.unshift(sc);
      }
    }
    state.activeSourcingEnqId = enqId;
    navigate("costing");
  }

  function requestQuotesAllSuppliers(enqId) {
    const sc = CVH_DATA.newItemSourcing.find(s => s.enquiryId === enqId);
    if (!sc) return;
    const activeSups = CVH_DATA.suppliers.filter(s => s.status === "Active");
    sc.sentToAllSuppliers = true;
    sc.cooSupplierStatus = "Quote Requests Sent to All Suppliers";
    activeSups.forEach(s => {
      CVH_DATA.communicationLog.unshift({
        date: nowStamp().slice(0, 16),
        record: sc.enquiryId,
        channel: "Sourcing Email -> Manufacturer",
        fromTo: `Sourcing -> ${s.name} (${s.country})`,
        subject: `Quotation Request for ${sc.itemName} (${sc.qty} pcs)`,
        attachment: `${sc.enquiryId}_Design_Spec.pdf`
      });
    });
    recordHistory({
      category: "Enquiry & Quote",
      enquiryId: sc.enquiryId,
      customerId: sc.customerId,
      title: `Quote Requests Sent to All ${activeSups.length} Active Suppliers`,
      detail: `Broadcasted ${sc.itemName} (${sc.qty} pcs, ${sc.orderType}) to ${activeSups.map(s => `${s.name} (${s.country})`).join(", ")}.`,
      module: "M4",
      record: sc.enquiryId,
      action: "REQUEST_ALL_QUOTES",
      prevVal: "Pending Sourcing",
      newVal: `Sent to ${activeSups.length} suppliers`
    });
    toast(`Quotation request emailed to all ${activeSups.length} active suppliers!`);
    render();
  }

  function openRecordSupplierQuoteModal(enqId) {
    const activeSups = CVH_DATA.suppliers.filter(s => s.status === "Active");
    openModal(
      `Record Supplier Quotation — ${enqId}`,
      `
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Manufacturer</label>
            <select id="sq-sup" class="select">${activeSups.map(s => `<option value="${s.id}">${s.name} (${s.country})</option>`).join("")}</select>
          </div>
          <div class="form-group">
            <label class="form-label">Supplier Currency</label>
            <select id="sq-curr" class="select" onchange="document.getElementById('sq-fx').value=CVH_DATA.fxRates[this.value]">
              <option value="INR">INR (India)</option>
              <option value="PKR">PKR (Pakistan)</option>
              <option value="CNY">CNY (China)</option>
              <option value="USD">USD</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Exchange Rate (1 USD = Local)</label>
            <input id="sq-fx" class="input mono" type="number" step="0.01" value="${CVH_DATA.fxRates.INR}" />
          </div>
          <div class="form-group">
            <label class="form-label">Quoted Unit Price (Local Currency)</label>
            <input id="sq-local" class="input mono" type="number" step="0.01" value="680" />
          </div>
          <div class="form-group">
            <label class="form-label">Lead Time (Days)</label>
            <input id="sq-lead" class="input mono" type="number" value="32" />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Terms</label>
            <input id="sq-terms" class="input" value="30% Adv / 70% BL" />
          </div>
        </div>
      `,
      `<button class="btn btn-primary" onclick="CVH_APP.saveSupplierQuote('${enqId}')">Save Supplier Quote</button>`
    );
  }

  function saveSupplierQuote(enqId) {
    const sc = CVH_DATA.newItemSourcing.find(s => s.enquiryId === enqId);
    const sup = CVH_DATA.suppliers.find(s => s.id === document.getElementById("sq-sup").value);
    if (!sc || !sup) return;
    const curr = document.getElementById("sq-curr").value;
    const fx = parseFloat(document.getElementById("sq-fx").value) || 1;
    const localP = parseFloat(document.getElementById("sq-local").value) || 0;
    const usdP = Number((localP / fx).toFixed(2));
    const lead = parseInt(document.getElementById("sq-lead").value, 10) || 30;
    const terms = document.getElementById("sq-terms").value;

    const existingIdx = sc.manufacturerQuotes.findIndex(q => q.supplierId === sup.id);
    const entry = {
      supplierId: sup.id,
      supplier: `${sup.name} (${sup.country})`,
      currency: curr,
      fxRate: fx,
      localPrice: localP,
      priceLocal: `${curr} ${localP} / pc`,
      priceUsd: usdP,
      leadDays: lead,
      terms,
      validity: addDays(CVH_DATA.systemDate, 30),
      file: `${sup.id}_Quote_${enqId}.pdf`,
      status: "Quote Received"
    };
    if (existingIdx >= 0) sc.manufacturerQuotes[existingIdx] = entry;
    else sc.manufacturerQuotes.push(entry);

    recordHistory({
      category: "Enquiry & Quote",
      enquiryId: sc.enquiryId,
      customerId: sc.customerId,
      supplierId: sup.id,
      title: `Supplier Quote Received: ${sup.name} (${curr} ${localP} = $${usdP})`,
      detail: `FX 1 USD = ${fx} ${curr}, Lead Time ${lead}d, Terms: ${terms}.`,
      files: [entry.file],
      module: "M4",
      record: sc.enquiryId,
      action: "SUPPLIER_QUOTE",
      prevVal: "Requested",
      newVal: `${sup.name}: $${usdP}`
    });
    closeModal();
    toast(`Recorded quote from ${sup.name} ($${usdP} USD).`);
    render();
  }

  function selectSupplierForItem(enqId, supId) {
    const sc = CVH_DATA.newItemSourcing.find(s => s.enquiryId === enqId) || CVH_DATA.newItemSourcing[0];
    const mq = sc.manufacturerQuotes.find(m => m.supplierId === supId);
    const sup = CVH_DATA.suppliers.find(s => s.id === supId);
    sc.selectedSupplierId = supId;
    sc.cooSupplierStatus = "Confirmed by COO";
    if (mq) {
      sc.costingSheet.localCurrency = mq.currency;
      sc.costingSheet.exchangeRate = mq.fxRate;
      sc.costingSheet.localMfgPrice = mq.localPrice;
      sc.costingSheet.mfgPriceUsd = mq.priceUsd;
      const cs = sc.costingSheet;
      cs.totalCvhCostUsd = Number((cs.mfgPriceUsd + cs.oceanFreightUsd + cs.customsDutyUsd + cs.portClearanceUsd + cs.usTruckingUsd).toFixed(2));
      cs.sellingPriceUsd = Number((cs.totalCvhCostUsd / (1 - cs.appliedMarginPct / 100)).toFixed(2));
    }
    recordHistory({
      category: "Approvals & Status",
      enquiryId: sc.enquiryId,
      customerId: sc.customerId,
      supplierId: supId,
      title: `Winning Supplier Confirmed by COO: ${sup ? sup.name : supId}`,
      detail: mq ? `Selected at ${mq.priceLocal} ($${mq.priceUsd} USD, 1 USD = ${mq.fxRate} ${mq.currency}). Costing sheet updated.` : "Supplier confirmed.",
      module: "M4 / M6",
      record: sc.enquiryId,
      action: "CONFIRM_SUPPLIER",
      prevVal: "Comparing Quotes",
      newVal: sup ? sup.name : supId
    });
    toast(`COO confirmed ${sup ? sup.name : supId} & loaded quote into Costing Sheet.`);
    render();
  }

  function onCostingCurrencyChange() {
    const curr = document.getElementById("cs-curr").value;
    const rate = CVH_DATA.fxRates[curr] || 1;
    document.getElementById("cs-fx").value = rate;
    recalcCosting(true);
  }

  function recalcCosting(fromLocal = false) {
    const val = id => parseFloat(document.getElementById(id).value) || 0;
    const activeEnqId = state.activeSourcingEnqId || CVH_DATA.newItemSourcing[0].enquiryId;
    const sc = CVH_DATA.newItemSourcing.find(s => s.enquiryId === activeEnqId) || CVH_DATA.newItemSourcing[0];
    if (fromLocal) {
      const fx = val("cs-fx") || 1;
      const localMfg = val("cs-local-mfg");
      const usdMfg = Number((localMfg / fx).toFixed(2));
      document.getElementById("cs-mfg").value = usdMfg;
    }
    const mfgUsd = val("cs-mfg");
    const cost = mfgUsd + val("cs-freight") + val("cs-duty") + val("cs-clear") + val("cs-truck");
    const margin = val("cs-margin");
    const sell = margin < 100 ? cost / (1 - margin / 100) : cost;
    document.getElementById("cs-total-cost").textContent = "$" + cost.toFixed(2);
    document.getElementById("cs-selling").textContent = "$" + sell.toFixed(2);
    document.getElementById("cs-total-order").textContent = "$" + Math.round(sell * sc.qty).toLocaleString();
  }

  function applyCostingToQuote(enqId) {
    const sc = CVH_DATA.newItemSourcing.find(s => s.enquiryId === enqId) || CVH_DATA.newItemSourcing[0];
    const enq = CVH_DATA.enquiries.find(e => e.id === sc.enquiryId);
    const val = id => parseFloat(document.getElementById(id).value) || 0;
    const curr = document.getElementById("cs-curr").value;
    const fx = val("cs-fx") || 1;
    const localMfg = val("cs-local-mfg");
    const mfgUsd = val("cs-mfg");
    const cost = mfgUsd + val("cs-freight") + val("cs-duty") + val("cs-clear") + val("cs-truck");
    const margin = val("cs-margin");
    const sell = margin < 100 ? cost / (1 - margin / 100) : cost;

    Object.assign(sc.costingSheet, {
      localCurrency: curr,
      exchangeRate: fx,
      localMfgPrice: localMfg,
      mfgPriceUsd: Number(mfgUsd.toFixed(2)),
      oceanFreightUsd: val("cs-freight"),
      customsDutyUsd: val("cs-duty"),
      portClearanceUsd: val("cs-clear"),
      usTruckingUsd: val("cs-truck"),
      totalCvhCostUsd: Number(cost.toFixed(2)),
      appliedMarginPct: margin,
      sellingPriceUsd: Number(sell.toFixed(2))
    });

    let q = CVH_DATA.quotations.find(x => x.enquiryId === sc.enquiryId);
    if (!q) {
      const qid = "QTN-2026-014" + (CVH_DATA.quotations.length + 1);
      q = {
        id: qid,
        enquiryId: sc.enquiryId,
        version: "v1",
        versions: [`v1 (${CVH_DATA.systemDate}): Created from ${curr} Costing (1 USD = ${fx} ${curr})`],
        customerId: sc.customerId,
        customerName: sc.customerName,
        salesRepId: enq ? enq.salesRepId : "REP-01",
        salesRepName: enq ? enq.salesRepName : "Daniel Mercer",
        productId: enq && enq.matchedProductId ? enq.matchedProductId : "PRD-1001",
        item: sc.itemName,
        qty: sc.qty,
        orderType: sc.orderType,
        mfgUnitPrice: Number(mfgUsd.toFixed(2)),
        cvhUnitCost: Number(cost.toFixed(2)),
        marginPct: margin,
        sellingUnitPrice: Number(sell.toFixed(2)),
        totalSelling: Math.round(sell * sc.qty),
        validity: addDays(CVH_DATA.systemDate, 20),
        terms: "Net 60 Days (Custom Early-Pay Terms)",
        cooStatus: "Pending COO Approval",
        locked: true,
        sentToCustomer: false,
        customerDecision: "Awaiting COO Approval",
        customerReason: "",
        convertedOrderId: null
      };
      CVH_DATA.quotations.unshift(q);
      CVH_DATA.approvalQueue.unshift({
        id: "APR-" + (905 + CVH_DATA.approvalQueue.length),
        stepType: "Quotation Updated w/ Costing & Margin",
        recordId: qid,
        customerId: sc.customerId,
        customerName: sc.customerName,
        supplierId: sc.selectedSupplierId,
        supplierName: (CVH_DATA.suppliers.find(s => s.id === sc.selectedSupplierId) || {}).name || "Selected Supplier",
        submittedBy: getCurrentRole().userLabel,
        submittedAt: nowStamp().slice(0, 16),
        ageHours: 0,
        summary: `${sc.itemName} (${sc.qty} pcs) — ${curr} ${localMfg} (1 USD = ${fx}) -> Mfg $${mfgUsd.toFixed(2)}, Cost $${cost.toFixed(2)}, Margin ${margin}%, Sell $${sell.toFixed(2)}.`,
        attachments: [`Costing_${qid}.xlsx`],
        status: "Pending Approval",
        locked: true
      });
    } else {
      q.mfgUnitPrice = Number(mfgUsd.toFixed(2));
      q.cvhUnitCost = Number(cost.toFixed(2));
      q.marginPct = margin;
      q.sellingUnitPrice = Number(sell.toFixed(2));
      q.totalSelling = Math.round(sell * q.qty);
    }

    recordHistory({
      category: "Enquiry & Quote",
      enquiryId: sc.enquiryId,
      quotationId: q.id,
      customerId: sc.customerId,
      supplierId: sc.selectedSupplierId,
      title: `Costing (${curr} -> USD) Applied to ${q.id} & Submitted to COO`,
      detail: `1 USD = ${fx} ${curr}. Mfg $${mfgUsd.toFixed(2)}, Landed Cost $${cost.toFixed(2)}, Margin ${margin}%, Selling $${sell.toFixed(2)}/pc ($${q.totalSelling.toLocaleString()}).`,
      module: "M4 / M3",
      record: q.id,
      action: "COSTING_SUBMIT",
      prevVal: "Costing Sheet",
      newVal: `${q.id} ($${sell.toFixed(2)}/pc)`
    });

    toast(`${q.id} updated with ${curr} -> USD costing & submitted to COO Approval Queue!`);
    navigate("quotations");
  }

  function renderOrderNextBtn(o) {
    if (!o) return "";
    if (o.status === "Pending COO Approval") {
      const apr = CVH_DATA.approvalQueue.find(a => (a.orderId === o.id || a.recordId === o.supplierPoNo) && a.status === "Pending Approval");
      return apr
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.openApprovalModal('${apr.id}')">Next: COO Approve PO &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('approvals')">Next: COO Queue &rarr;</button>`;
    }
    if (o.status === "Approved" || o.status === "In Production") {
      const p = CVH_DATA.productions.find(x => x.orderId === o.id);
      return p
        ? `<button class="btn btn-sm btn-primary" onclick="CVH_APP.submitQcToCoo('${p.id}')">Next: Submit Final QC &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('production-qc')">Next: Start Production/QC &rarr;</button>`;
    }
    if (o.status === "Under QC") {
      const apr = CVH_DATA.approvalQueue.find(a => a.orderId === o.id && a.stepType.includes("QC") && a.status === "Pending Approval");
      return apr
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.openApprovalModal('${apr.id}')">Next: COO Approve QC &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('production-qc')">Next: Complete QC &rarr;</button>`;
    }
    if (o.status === "Shipped" || o.status === "In Transit" || o.status === "Arrived") {
      const sh = CVH_DATA.shipments.find(x => x.orderId === o.id);
      return sh
        ? `<button class="btn btn-sm btn-approve" onclick="CVH_APP.recordPod('${sh.id}')">Next: Record POD &amp; Deliver &rarr;</button>`
        : `<button class="btn btn-sm" onclick="CVH_APP.navigate('shipping')">Next: Track Delivery &rarr;</button>`;
    }
    if (o.paymentStatus !== "Paid") {
      return `<button class="btn btn-sm btn-primary" onclick="CVH_APP.openRecordPaymentModal('${o.id}')">Next: Record Payment &rarr;</button>`;
    }
    if (o.commissionStatus.startsWith("Eligible")) {
      return `<button class="btn btn-sm btn-approve" onclick="CVH_APP.releaseCommission('${o.id}')">Next: Release Commission &rarr;</button>`;
    }
    return `<span class="badge badge-success">Flow Complete</span>`;
  }

  return {
    state,
    render,
    toast,
    openModal,
    closeModal,
    navigate,
    openOrderDetail,
    openMasterDetailModal,
    setShipTab: (t) => { state.shipTab = t; render(); },
    setPayTab: (t) => { state.payTab = t; render(); },
    setAdminTab: (t) => { state.adminTab = t; render(); },
    switchRole,
    getCurrentRole,
    daysBetween,
    setDetailTab: (t) => { state.detailTab = t; render(); },
    setHistoryCatFilter: (c) => { state.historyCatFilter = c; render(); },
    openOrderStatusModal,
    saveOrderStatus,
    resetDemoData,
    logout: () => { state.loggedIn = false; render(); },
    loginAsRole: (roleId) => { state.currentRoleId = roleId; state.loggedIn = true; state.authError = ""; state.activePage = "dashboard"; state.detail360 = null; render(); },
    toggleAuthOtp: (v) => { state.authOtpStep = v; render(); },
    simulateAuthError: () => { state.authError = "Invalid password or session expired (Attempt logged)."; render(); },
    openPasswordResetModal: () => openModal("Password Reset", `<div class="form-group"><label class="form-label">Work Email</label><input class="input" value="aarav@cvh-platform.com" /></div>`, `<button class="btn btn-primary" onclick="CVH_APP.closeModal(); CVH_APP.toast('Password reset link sent.')">Send Reset Link</button>`),
    setDashTab: (t) => { state.dashTab = t; render(); },
    setDashFilter: (k, v) => { if (k === "period") state.dashFilterPeriod = v; if (k === "customer") state.dashFilterCustomer = v; if (k === "supplier") state.dashFilterSupplier = v; render(); },
    setAprFilter: (k, v) => { if (k === "type") state.aprFilterType = v; if (k === "search") state.aprSearch = v; render(); },
    openApprovalModal,
    decideApproval,
    setEnqTab: (t) => { state.enqTab = t; render(); },
    openNewEnquiryModal,
    saveNewEnquiry,
    createQuoteFromEnquiry,
    resubmitRejectedQuote: (id) => { const q = CVH_DATA.quotations.find(x => x.id === id); if (q) { q.cooStatus = "Pending COO Approval"; q.locked = true; recordHistory({ category: "Enquiry & Quote", quotationId: q.id, customerId: q.customerId, title: `Quotation ${q.id} Resubmitted to COO`, detail: "Edited after COO rejection and resubmitted.", module: "M3", record: q.id, action: "RESUBMIT", prevVal: "Edit Required", newVal: "Pending COO Approval" }); toast(`${id} resubmitted to COO.`); render(); } },
    sendQuoteEmail: (id) => { const q = CVH_DATA.quotations.find(x => x.id === id); if (q) { q.sentToCustomer = true; q.customerDecision = "Sent to Customer"; CVH_DATA.communicationLog.unshift({ date: nowStamp().slice(0, 16), record: q.id, channel: "System Email -> Customer", fromTo: `Sales -> ${q.customerName}`, subject: `CVH Approved Quotation ${q.id}`, attachment: `${q.id}_${q.version}.pdf` }); recordHistory({ category: "Enquiry & Quote", quotationId: q.id, customerId: q.customerId, title: `Approved Quotation ${q.id} Emailed to ${q.customerName}`, detail: `Sent ${q.version} ($${q.totalSelling.toLocaleString()}) to customer.`, files: [`${q.id}_${q.version}.pdf`], module: "M3", record: q.id, action: "EMAIL_QUOTE", prevVal: "COO Approved", newVal: "Sent to Customer" }); toast(`${id} emailed to customer.`); render(); } },
    markQuoteCustomerApproved: (id) => { const q = CVH_DATA.quotations.find(x => x.id === id); if (q) { q.customerDecision = "Approved"; recordHistory({ category: "Enquiry & Quote", quotationId: q.id, customerId: q.customerId, title: `Customer Approved Quotation ${q.id}`, detail: `Customer ${q.customerName} approved quote; ready to convert to Customer Order & Supplier PO.`, module: "M3", record: q.id, action: "CUSTOMER_APPROVE", prevVal: "Sent to Customer", newVal: "Approved" }); toast(`${id} marked Customer Approved — ready to convert to Order!`); render(); } },
    openSourcingForEnquiry,
    requestQuotesAllSuppliers,
    openRecordSupplierQuoteModal,
    saveSupplierQuote,
    selectSupplierForItem,
    onCostingCurrencyChange,
    recalcCosting,
    applyCostingToQuote,
    setOrdFilter: (k, v) => { if (k === "type") state.ordFilterType = v; if (k === "status") state.ordFilterStatus = v; if (k === "search") state.ordSearch = v; render(); },
    renderOrderNextBtn,
    openCreateOrderModal,
    saveCustomOrder,
    openOrderAmendmentModal: (orderId) => openModal(`Amend Order ${orderId}`, `<div class="form-group"><label class="form-label">Amendment Summary (Requires COO Re-Approval)</label><input id="am-txt" class="input" value="Updated delivery window & carton label spec" /></div>`, `<button class="btn btn-primary" onclick="CVH_APP.saveAmendment('${orderId}')">Submit Amendment</button>`),
    saveAmendment: (orderId) => { const o = CVH_DATA.orders.find(x => x.id === orderId); const txt = document.getElementById("am-txt").value; if (o && txt) { const ver = "v1." + (o.amendments.length + 1); o.amendments.push({ version: ver, date: CVH_DATA.systemDate, summary: txt, approvedBy: "Pending COO Re-Approval" }); recordHistory({ category: "Approvals & Status", orderId: o.id, title: `Order Amendment ${ver} Submitted`, detail: txt, module: "M5", record: o.id, action: "AMEND", prevVal: "Current Spec", newVal: `${ver}: ${txt}` }); closeModal(); toast("Amendment added & logged."); render(); } },
    openPrintableDoc,
    selectProd: (id) => { state.selectedProdId = id; render(); },
    reassignQc: (id) => { const p = CVH_DATA.productions.find(x => x.id === id); if (p) { p.assignedInspectorId = "USR-05"; p.assignedInspector = "Imran Khan"; recordHistory({ category: "QC & Photos", orderId: p.orderId, supplierId: p.supplierId, customerId: p.customerId, title: `QC Inspector Assigned (${p.assignedInspector})`, detail: `Assigned to ${p.id} at ${p.location}.`, module: "M7", record: p.id, action: "ASSIGN_QC", prevVal: "Unassigned", newVal: p.assignedInspector }); toast(`Assigned Imran Khan to ${id}.`); render(); } },
    openAddQcCheckModal: (prodId) => openModal("Add QC Checklist Parameter", `<div class="form-group"><label class="form-label">Parameter</label><input id="qc-p" class="input" value="Packaging Drop Test" /></div><div class="form-group"><label class="form-label">Notes</label><input id="qc-n" class="input" value="Passed 5-point carton drop test" /></div>`, `<button class="btn btn-primary" onclick="CVH_APP.saveQcCheck('${prodId}')">Add Check</button>`),
    saveQcCheck: (prodId) => { const p = CVH_DATA.productions.find(x => x.id === prodId); if (p) { const param = document.getElementById("qc-p").value; const note = document.getElementById("qc-n").value; p.checklist.push({ param, status: "Pass", note }); recordHistory({ category: "QC & Photos", orderId: p.orderId, supplierId: p.supplierId, customerId: p.customerId, title: `QC Checklist Parameter Added: ${param}`, detail: `Result: Pass — ${note}`, module: "M7", record: p.id, action: "QC_CHECK", prevVal: "Checklist", newVal: `${param}: Pass` }); closeModal(); render(); } },
    addQcPhoto: (prodId) => { const p = CVH_DATA.productions.find(x => x.id === prodId); if (p) { const fname = `QC_Site_Photo_${p.images.length + 1}.jpg`; p.images.push(fname); recordHistory({ category: "QC & Photos", orderId: p.orderId, supplierId: p.supplierId, customerId: p.customerId, title: `QC Inspection Photo Uploaded (${fname})`, detail: `Photo captured at ${p.location} and stored to AWS S3.`, files: [fname], module: "M7", record: p.id, action: "QC_PHOTO", prevVal: `${p.images.length - 1} photos`, newVal: `${p.images.length} photos (${fname})` }); toast("QC Photo uploaded & saved to history."); render(); } },
    submitQcToCoo: (prodId) => {
      const p = CVH_DATA.productions.find(x => x.id === prodId);
      if (!p) return;
      p.cooQcStatus = "Pending COO Approval";
      p.status = "Final QC Submitted";
      p.inspectionStage = "Final Inspection";
      p.qcResult = "Pass";
      const ord = CVH_DATA.orders.find(o => o.id === p.orderId);
      if (ord) ord.status = "Under QC";
      const qcId = "QC-" + p.id.replace("PROD-", "");
      if (!CVH_DATA.approvalQueue.some(a => a.recordId === qcId && a.status === "Pending Approval")) {
        CVH_DATA.approvalQueue.unshift({
          id: "APR-" + (905 + CVH_DATA.approvalQueue.length),
          stepType: "QC Inspection Report",
          recordId: qcId,
          orderId: p.orderId,
          customerId: p.customerId,
          customerName: p.customerName,
          supplierId: p.supplierId,
          supplierName: p.supplierName,
          submittedBy: getCurrentRole().userLabel,
          submittedAt: nowStamp().slice(0, 16),
          ageHours: 0,
          summary: `Final QC for ${p.orderId} at ${p.location} — ${p.checklist.length} checks Passed, ${p.images.length} photos attached.`,
          attachments: p.images.slice(),
          status: "Pending Approval",
          locked: true
        });
      }
      recordHistory({ category: "QC & Photos", orderId: p.orderId, supplierId: p.supplierId, customerId: p.customerId, title: `Final QC Report Submitted to COO (${qcId})`, detail: `Submitted ${p.checklist.length} checklist items & ${p.images.length} photos for COO approval.`, files: p.images, module: "M7", record: p.id, action: "SUBMIT_QC", prevVal: "In Progress", newVal: "Pending COO Approval" });
      toast(`Final QC report ${qcId} submitted to COO Approval Queue!`);
      render();
    },
    setShpType: (v) => { state.shpFilterType = v; render(); },
    selectShp: (id) => { state.selectedShpId = id; render(); },
    openAddTrackingModal: (shpId) => openModal("Add Shipment Tracking Update", `<div class="form-group"><label class="form-label">Location</label><input id="trk-loc" class="input" value="Port of Los Angeles Outer Anchorage" /></div><div class="form-group"><label class="form-label">Update Note</label><input id="trk-note" class="input" value="Pilot boarded; berthing tonight." /></div>`, `<button class="btn btn-primary" onclick="CVH_APP.saveTracking('${shpId}')">Add Update</button>`),
    saveTracking: (shpId) => { const s = CVH_DATA.shipments.find(x => x.id === shpId); if (s) { const loc = document.getElementById("trk-loc").value; const note = document.getElementById("trk-note").value; const prevLoc = s.currentLocation; s.currentLocation = loc; s.timeline.unshift({ date: CVH_DATA.systemDate, location: loc, note }); recordHistory({ category: "Tracking & Docs", orderId: s.orderId, customerId: s.customerId, title: `Tracking Update (${s.id}): ${loc}`, detail: note, module: "M8", record: s.id, action: "TRACKING_UPDATE", prevVal: prevLoc, newVal: loc }); closeModal(); toast("Tracking updated & saved to history."); render(); } },
    notifyCustomerArrival: (shpId) => { const s = CVH_DATA.shipments.find(x => x.id === shpId); CVH_DATA.communicationLog.unshift({ date: nowStamp().slice(0, 16), record: s.orderId, channel: "System Email -> Customer", fromTo: `Logistics -> ${s.customerName}`, subject: `Arrival & Pickup Notice — ${s.orderId}`, attachment: `${s.id}_Arrival_Notice.pdf` }); recordHistory({ category: "Tracking & Docs", orderId: s.orderId, customerId: s.customerId, title: `Arrival Notification Sent to ${s.customerName}`, detail: `Customer notified regarding ${s.id} at ${s.currentLocation}.`, module: "M8", record: s.id, action: "EMAIL_CUSTOMER", prevVal: "—", newVal: "Arrival Notice Sent" }); toast(`Arrival & pickup email sent to ${s.customerName}.`); render(); },
    recordPod: (shpId) => { const s = CVH_DATA.shipments.find(x => x.id === shpId); if (s) { const podFile = `POD_Signed_${s.orderId}.pdf`; s.status = "Delivered"; s.truckingInfo.podStatus = podFile; const o = CVH_DATA.orders.find(x => x.id === s.orderId); const prevSt = o ? o.status : "In Transit"; if (o) o.status = "Delivered"; recordHistory({ category: "Tracking & Docs", orderId: s.orderId, customerId: s.customerId, title: `POD Uploaded & Order Marked Delivered (${s.orderId})`, detail: `Proof of Delivery ${podFile} recorded.`, files: [podFile], module: "M8", record: s.orderId, action: "POD_DELIVERED", prevVal: prevSt, newVal: "Delivered" }); toast(`POD recorded & ${s.orderId} marked Delivered.`); render(); } },
    selectClr: (id) => { state.clrOrderId = id; render(); },
    uploadOrBumpDoc: (orderId, idx) => { const c = CVH_DATA.clearanceRecords.find(x => x.orderId === orderId); if (c) { const d = c.requiredDocs[idx]; d.superseded = d.file ? `${d.version} (${d.file})` : d.superseded; d.version = d.version === "-" ? "v1" : "v" + (parseInt(d.version.slice(1), 10) + 1); d.file = `${d.type.replace(/\s+/g, "_")}_${orderId}_${d.version}.pdf`; d.status = "Received"; recordHistory({ category: "Tracking & Docs", orderId, customerId: c.customerId, title: `Clearance Document Uploaded: ${d.type} (${d.version})`, detail: `Stored ${d.file} in AWS S3.${d.superseded ? ` Superseded: ${d.superseded}` : ""}`, files: [d.file], module: "M9", record: orderId, action: "UPLOAD_DOC", prevVal: d.superseded || "Pending", newVal: d.file }); toast(`Uploaded ${d.file} to S3 & logged history.`); render(); } },
    shareClearanceDocs: (orderId) => { const c = CVH_DATA.clearanceRecords.find(x => x.orderId === orderId); if (c) { const shared = []; c.requiredDocs.forEach(d => { if (d.status === "Received") { d.status = "Shared"; shared.push(d.file); } }); recordHistory({ category: "Tracking & Docs", orderId, customerId: c.customerId, title: `Clearance Documents Emailed to ${c.customerName}`, detail: `Shared ${shared.length} documents.`, files: shared, module: "M9", record: orderId, action: "SHARE_DOCS", prevVal: "Received", newVal: `Shared (${shared.length} files)` }); toast(`Shared clearance docs with ${c.customerName}.`); render(); } },
    openRecordPaymentModal,
    onPayOrderChange,
    recalcPayModal,
    savePayment,
    formatEarlyPayOffer,
    advanceSystemDate,
    resetSystemDate,
    releaseCommission,
    openEditCommissionModal,
    saveEditCommission,
    setMdTab: (t) => { state.mdTab = t; render(); },
    setMdSearch: (v) => { state.mdSearch = v; render(); },
    openMasterCreateModal,
    saveNewSalesRep,
    saveMasterRecord,
    toggleSupplierStatus: (id) => { const s = CVH_DATA.suppliers.find(x => x.id === id); if (s) { s.status = s.status === "Active" ? "Inactive" : "Active"; toast(`${s.name} is now ${s.status}.`); render(); } },
    setCommsTab: (t) => { state.commsTab = t; render(); },
    setAuditSearch: (v) => { state.auditSearch = v; render(); },
    selectRbacRole: (id) => { state.rbacRoleId = id; render(); },
    toggleRoleFlag: (roleId, flag, val) => { const r = CVH_DATA.roles.find(x => x.id === roleId); if (r) { r[flag] = val; toast("Role permission updated."); render(); } },
    togglePerm: (roleId, pageKey, perm, val) => { const r = CVH_DATA.roles.find(x => x.id === roleId); if (r) { r.permissions[pageKey] = r.permissions[pageKey] || { view: false, add: false, edit: false, delete: false }; r.permissions[pageKey][perm] = val; toast(`Updated ${r.name} -> ${pageKey}.${perm}`); render(); } },
    toggleUserStatus: (id) => { const u = CVH_DATA.users.find(x => x.id === id); if (u) { u.status = u.status === "Active" ? "Inactive" : "Active"; toast(`${u.name} ${u.status}.`); render(); } },
    openCreateRoleModal: () => openModal("Create Dynamic Role", `<div class="form-group"><label class="form-label">Role Name</label><input id="new-role-name" class="input" placeholder="e.g., Regional Logistics Lead" /></div>`, `<button class="btn btn-primary" onclick="CVH_APP.createDynamicRole()">Create Role</button>`),
    createDynamicRole: () => { const n = document.getElementById("new-role-name").value.trim(); if (!n) return; const id = "role_" + Date.now(); CVH_DATA.roles.push({ id, name: n, userLabel: `User (${n})`, initials: n.slice(0, 2).toUpperCase(), canSeeCostMargin: false, canApproveReject: false, recordScope: "Custom Role", permissions: { dashboard: { view: true, add: false, edit: false, delete: false } } }); state.rbacRoleId = id; closeModal(); toast(`Role "${n}" created.`); render(); },
    openCreateUserModal: () => openModal("Create User", `<div class="form-group"><label class="form-label">Full Name</label><input id="nu-name" class="input" placeholder="Full name" /></div><div class="form-group"><label class="form-label">Email</label><input id="nu-email" class="input" placeholder="user@cvh-platform.com" /></div><div class="form-group"><label class="form-label">Assign Role</label><select id="nu-role" class="select">${CVH_DATA.roles.map(r => `<option value="${r.id}">${r.name}</option>`).join("")}</select></div>`, `<button class="btn btn-primary" onclick="CVH_APP.saveNewUser()">Create User</button>`),
    saveNewUser: () => { const name = document.getElementById("nu-name").value.trim(); if (!name) return; CVH_DATA.users.push({ id: "USR-0" + (CVH_DATA.users.length + 1), name, email: document.getElementById("nu-email").value || "user@cvh-platform.com", roleId: document.getElementById("nu-role").value, status: "Active", lastLogin: "Never", ip: "—", otpEnabled: false }); closeModal(); toast(`User ${name} created.`); render(); },
    confirmMigration: () => { CVH_DATA.migrationBatches.forEach(b => b.status = "Reconciled & Confirmed"); toast("All migration batches confirmed by CVH."); render(); },
    openSowMap,
    runGlobalSearch,
    exportReport: (key, fmt) => { if (fmt === "CSV") { toast(`Exported CVH_${key}_report.csv`); } else { openPrintableDoc("statement", "CUS-US-01"); } }
  };
})();

document.addEventListener("DOMContentLoaded", function () {
  CVH_APP.render();
});
