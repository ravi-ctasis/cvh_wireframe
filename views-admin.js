// ============================================================================
// views-admin.js — Master Data (M2), Notifications/Comms/Audit (M11),
// Users & Dynamic RBAC (M1B-D), Data Migration (M13), System & QA (M14)
// ============================================================================

window.CVH_VIEWS = window.CVH_VIEWS || {};

window.CVH_VIEWS.renderMasterData = function (state) {
  const role = CVH_APP.getCurrentRole();
  const tab = state.mdTab || "suppliers";
  const search = (state.mdSearch || "").toLowerCase();

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Master Data Management</h1>
          <span class="badge badge-blue">Module 2</span>
        </div>
        <p class="page-desc">360° directories for Manufacturers (India, Pakistan, China), US Customers, Products (Details &amp; Price History only), and Salespeople.</p>
      </div>
      <div class="page-actions">
        <input class="input" style="width:230px;" placeholder="Search suppliers, customers, items..." value="${state.mdSearch || ""}" oninput="CVH_APP.setMdSearch(this.value)" />
        <button class="btn btn-primary" onclick="CVH_APP.openMasterCreateModal('${tab}')">+ Add ${tab === "suppliers" ? "Supplier" : tab === "customers" ? "Customer" : tab === "products" ? "Product" : "Salesperson"}</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "suppliers" ? "active" : ""}" onclick="CVH_APP.setMdTab('suppliers')">Suppliers / Manufacturers (${CVH_DATA.suppliers.length})</button>
      <button class="tab-btn ${tab === "customers" ? "active" : ""}" onclick="CVH_APP.setMdTab('customers')">US Customers (${CVH_DATA.customers.length})</button>
      <button class="tab-btn ${tab === "products" ? "active" : ""}" onclick="CVH_APP.setMdTab('products')">Products / Inventory (${CVH_DATA.products.length})</button>
      <button class="tab-btn ${tab === "salesreps" ? "active" : ""}" onclick="CVH_APP.setMdTab('salesreps')">Salespeople &amp; Commission Rates (${CVH_DATA.salesReps.length})</button>
    </div>

    ${tab === "suppliers" ? `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Manufacturers (India, Pakistan, China)</span>
          <span class="small muted">Click any supplier for full 360° profile, POs &amp; QC history</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID &amp; Name</th><th>Country &amp; Address</th><th>Categories</th><th>Order &amp; QC History</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${CVH_DATA.suppliers.filter(s => !search || s.name.toLowerCase().includes(search) || s.country.toLowerCase().includes(search)).map(s => `
                <tr>
                  <td>
                    <button class="link-btn" onclick="CVH_APP.open360('supplier', '${s.id}')"><strong>${s.name}</strong></button><br>
                    <span class="mono small muted">${s.id}</span> &bull; <span class="small muted">${s.contacts}</span>
                  </td>
                  <td class="small"><strong>${s.country}</strong> (${s.city})<br>${s.address}</td>
                  <td>${s.categories.map(c => `<span class="badge small">${c}</span>`).join(" ")}</td>
                  <td class="small">${s.orderCount} Orders &bull; QC: <strong>${s.qcPassRate}</strong></td>
                  <td><span class="badge ${s.status === "Active" ? "badge-success" : "badge-danger"}">${s.status}</span></td>
                  <td>
                    <div class="flex-gap">
                      <button class="btn btn-sm btn-primary" onclick="CVH_APP.open360('supplier', '${s.id}')">360° View</button>
                      <button class="btn btn-sm" onclick="CVH_APP.toggleSupplierStatus('${s.id}')">${s.status === "Active" ? "Deactivate" : "Activate"}</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : tab === "customers" ? `
      <div class="card">
        <div class="card-header">
          <span class="card-title">US Customers</span>
          <span class="small muted">Click any customer for 360° orders, payments, early-pay discounts &amp; shipments</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Company</th><th>Shipping Destination</th><th>Payment &amp; Early-Pay Terms</th><th>Salesperson</th><th>Orders &amp; Balance</th><th>360°</th></tr></thead>
            <tbody>
              ${CVH_DATA.customers.filter(c => !search || c.company.toLowerCase().includes(search)).map(c => {
                const rep = CVH_DATA.salesReps.find(r => r.id === c.assignedRepId);
                const co = CVH_DATA.orders.filter(o => o.customerId === c.id);
                const out = co.reduce((s, o) => s + o.pendingAmount + o.dueAmount, 0);
                return `
                  <tr>
                    <td><button class="link-btn" onclick="CVH_APP.open360('customer', '${c.id}')"><strong>${c.company}</strong></button><br><span class="small muted">${c.contacts}</span></td>
                    <td class="small">${c.destinationType}</td>
                    <td class="small"><span class="badge badge-purple">${c.paymentTerms}</span></td>
                    <td>${rep ? `<button class="link-btn" onclick="CVH_APP.open360('salesrep', '${rep.id}')">${rep.name}</button>` : "—"}</td>
                    <td class="mono small">${co.length} orders &bull; Out: <strong>$${out.toLocaleString()}</strong></td>
                    <td><button class="btn btn-sm btn-primary" onclick="CVH_APP.open360('customer', '${c.id}')">Customer 360°</button></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : tab === "products" ? `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Products ("Inventory" = Details &amp; Price History Only)</span>
          <span class="badge badge-info">No Stock Quantities Tracked per SOW</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Item Code &amp; Name</th><th>Specs</th><th>Mapped Supplier</th><th>Price History (${role.canSeeCostMargin ? "Mfg / CVH / Sell" : "Selling Only"})</th><th>360°</th></tr></thead>
            <tbody>
              ${CVH_DATA.products.filter(p => !search || p.name.toLowerCase().includes(search) || p.code.toLowerCase().includes(search)).map(p => `
                <tr>
                  <td><button class="link-btn mono" onclick="CVH_APP.open360('product', '${p.id}')"><strong>${p.code}</strong></button><br><strong>${p.name}</strong></td>
                  <td class="small">${p.specs}</td>
                  <td><button class="link-btn" onclick="CVH_APP.open360('supplier', '${p.supplierId}')">${p.supplierName}</button></td>
                  <td class="small mono">${p.priceHistory.map(ph => `<div>${ph.date}: ${role.canSeeCostMargin ? `Mfg ${ph.mfgPrice} | Cost ${ph.cvhCost} | ` : ""}<strong>Sell ${ph.sellingPrice}</strong></div>`).join("")}</td>
                  <td><button class="btn btn-sm btn-primary" onclick="CVH_APP.open360('product', '${p.id}')">Product 360°</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Salespeople Directory (Order-Wise Commission)</span>
          <span class="small muted">Commission is set per order (not pre-fixed) &amp; unlocks only after 60-day term maturity</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Salesperson</th><th>Type</th><th>Contact</th><th>Commission Policy</th><th>360° Ledger</th></tr></thead>
            <tbody>
              ${CVH_DATA.salesReps.map(r => `
                <tr>
                  <td><button class="link-btn" onclick="CVH_APP.open360('salesrep', '${r.id}')"><strong>${r.name}</strong></button><br><span class="mono small muted">${r.id}</span></td>
                  <td><span class="badge">${r.type}</span></td>
                  <td class="small">${r.email}<br>${r.phone}</td>
                  <td class="small">${r.commissionPolicy || "Order-Wise (% or Fixed $ — decided per order; unlocks after 60-day term)"}</td>
                  <td><button class="btn btn-sm btn-primary" onclick="CVH_APP.open360('salesrep', '${r.id}')">Salesperson 360°</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;
};

window.CVH_VIEWS.renderCommsAudit = function (state) {
  const tab = state.commsTab || "audit";
  const fSearch = (state.auditSearch || "").toLowerCase();

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Notifications, Communication &amp; Audit Trail</h1>
          <span class="badge badge-blue">Module 11</span>
        </div>
        <p class="page-desc">In-app &amp; email alerts, customizable email templates, communication log, and immutable audit trail (cannot be edited or deleted).</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-sm" onclick="CVH_APP.resetDemoData()">Reset Saved History / Demo Data</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "audit" ? "active" : ""}" onclick="CVH_APP.setCommsTab('audit')">Immutable Audit Trail (${CVH_DATA.auditTrail.length})</button>
      <button class="tab-btn ${tab === "full-history" ? "active" : ""}" onclick="CVH_APP.setCommsTab('full-history')">First-to-Last Full History (${CVH_DATA.historyEvents.length})</button>
      <button class="tab-btn ${tab === "notifications" ? "active" : ""}" onclick="CVH_APP.setCommsTab('notifications')">Notifications (${CVH_DATA.notifications.length})</button>
      <button class="tab-btn ${tab === "comms" ? "active" : ""}" onclick="CVH_APP.setCommsTab('comms')">Communication Log (${CVH_DATA.communicationLog.length})</button>
      <button class="tab-btn ${tab === "templates" ? "active" : ""}" onclick="CVH_APP.setCommsTab('templates')">Email Templates (${CVH_DATA.emailTemplates.length})</button>
    </div>

    ${tab === "audit" ? `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Immutable System Audit Trail</span>
          <div class="flex-gap">
            <span class="badge badge-warn">Immutable: Cannot Be Edited or Deleted</span>
            <input class="input" style="width:220px;" placeholder="Filter user, action, record..." value="${state.auditSearch || ""}" oninput="CVH_APP.setAuditSearch(this.value)" />
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Timestamp</th><th>User</th><th>Action</th><th>Module / Record</th><th>Previous Value &rarr; New Value</th></tr></thead>
            <tbody>
              ${CVH_DATA.auditTrail.filter(a => !fSearch || a.user.toLowerCase().includes(fSearch) || a.record.toLowerCase().includes(fSearch) || a.action.toLowerCase().includes(fSearch)).map(a => `
                <tr>
                  <td class="mono">${a.id}</td>
                  <td class="mono small">${a.time}</td>
                  <td>${a.user}</td>
                  <td><span class="badge ${a.action === "REJECT" ? "badge-danger" : a.action === "APPROVE" ? "badge-success" : "badge-info"}">${a.action}</span></td>
                  <td class="mono">${a.module} &bull; <strong>${a.record}</strong></td>
                  <td class="small"><span class="muted">${a.prevVal}</span> &rarr; <strong>${a.newVal}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : tab === "full-history" ? CVH_VIEWS_360.renderHistoryTimeline(CVH_DATA.historyEvents, state, "System-Wide First-to-Last History (All Modules)")
      : tab === "notifications" ? `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>Event</th><th>Target Role</th><th>Summary</th></tr></thead>
            <tbody>
              ${CVH_DATA.notifications.map(n => `
                <tr><td class="small muted">${n.time}</td><td><span class="badge badge-warn">${n.type}</span></td><td><strong>${n.targetRole}</strong></td><td><strong>${n.title}</strong><br><span class="small muted">${n.detail}</span></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : tab === "comms" ? `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Record</th><th>Channel</th><th>From / To</th><th>Subject &amp; Attachment</th></tr></thead>
            <tbody>
              ${CVH_DATA.communicationLog.map(c => `
                <tr><td class="mono small">${c.date}</td><td class="mono"><strong>${c.record}</strong></td><td><span class="badge">${c.channel}</span></td><td class="small">${c.fromTo}</td><td class="small"><strong>${c.subject}</strong><br><code>${c.attachment}</code></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Template Name</th><th>Subject</th><th>Variables</th></tr></thead>
            <tbody>
              ${CVH_DATA.emailTemplates.map(t => `
                <tr><td class="mono">${t.id}</td><td><strong>${t.name}</strong></td><td class="small">${t.subject}</td><td class="mono small muted">${t.variables}</td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;
};

window.CVH_VIEWS.renderAdminRbac = function (state) {
  const selectedRoleId = state.rbacRoleId || "sales";
  const editRole = CVH_DATA.roles.find(r => r.id === selectedRoleId) || CVH_DATA.roles[0];
  const pages = [
    { key: "dashboard", label: "Dashboard & Reports (M12)" },
    { key: "master-data", label: "Master Data (M2)" },
    { key: "enquiries", label: "Enquiries & Quotations (M3)" },
    { key: "costing", label: "Supplier Selection & Costing (M4)" },
    { key: "orders", label: "Orders & Supplier POs (M5)" },
    { key: "approvals", label: "COO Approval Queue (M6)" },
    { key: "production-qc", label: "Production & QC (M7)" },
    { key: "shipping", label: "Shipping & Delivery (M8)" },
    { key: "clearance", label: "Port Clearance & Docs (M9)" },
    { key: "payments", label: "Payments & Receivables (M10)" },
    { key: "commissions", label: "Salesguy 60-Day Commissions" },
    { key: "comms-audit", label: "Comms, Alerts & Audit (M11)" },
    { key: "admin-rbac", label: "Users, Roles & RBAC (M1)" },
    { key: "migration", label: "Data Migration (M13)" }
  ];

  return `
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1>Users, Dynamic Roles &amp; RBAC Matrix</h1>
          <span class="badge badge-blue">Module 1B–D</span>
        </div>
        <p class="page-desc">Configure dynamic roles, View/Add/Edit/Delete permissions per module, COO Approve/Reject authority, Cost/Margin field visibility, and user accounts.</p>
      </div>
      <div class="page-actions">
        <button class="btn" onclick="CVH_APP.openCreateRoleModal()">+ Create Dynamic Role</button>
        <button class="btn btn-primary" onclick="CVH_APP.openCreateUserModal()">+ Create User</button>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Dynamic Permission Matrix</span>
          <select class="select" style="width:auto;" onchange="CVH_APP.selectRbacRole(this.value)">
            ${CVH_DATA.roles.map(r => `<option value="${r.id}" ${r.id === editRole.id ? "selected" : ""}>Editing: ${r.name}</option>`).join("")}
          </select>
        </div>
        <div class="banner" style="margin-bottom:10px;">
          <div><strong>${editRole.name}</strong> &bull; ${editRole.recordScope}</div>
          <div class="flex-gap">
            <label class="small"><input type="checkbox" ${editRole.canSeeCostMargin ? "checked" : ""} onchange="CVH_APP.toggleRoleFlag('${editRole.id}', 'canSeeCostMargin', this.checked)" /> View Cost &amp; Margin</label>
            <label class="small"><input type="checkbox" ${editRole.canApproveReject ? "checked" : ""} onchange="CVH_APP.toggleRoleFlag('${editRole.id}', 'canApproveReject', this.checked)" /> COO Approve/Reject</label>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Module / Page</th><th>View</th><th>Add</th><th>Edit</th><th>Delete</th></tr></thead>
            <tbody>
              ${pages.map(pg => {
                const p = editRole.permissions[pg.key] || { view: false, add: false, edit: false, delete: false };
                return `
                  <tr>
                    <td class="small"><strong>${pg.label}</strong></td>
                    <td><input type="checkbox" ${p.view ? "checked" : ""} onchange="CVH_APP.togglePerm('${editRole.id}','${pg.key}','view',this.checked)" /></td>
                    <td><input type="checkbox" ${p.add ? "checked" : ""} onchange="CVH_APP.togglePerm('${editRole.id}','${pg.key}','add',this.checked)" /></td>
                    <td><input type="checkbox" ${p.edit ? "checked" : ""} onchange="CVH_APP.togglePerm('${editRole.id}','${pg.key}','edit',this.checked)" /></td>
                    <td><input type="checkbox" ${p.delete ? "checked" : ""} onchange="CVH_APP.togglePerm('${editRole.id}','${pg.key}','delete',this.checked)" /></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="card-header"><span class="card-title">Users (${CVH_DATA.users.length})</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Role</th><th>Last Login</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${CVH_DATA.users.map(u => {
                  const r = CVH_DATA.roles.find(x => x.id === u.roleId);
                  return `
                    <tr>
                      <td><strong>${u.name}</strong><br><span class="small muted">${u.email}</span></td>
                      <td><span class="badge">${r ? r.name : u.roleId}</span></td>
                      <td class="small mono">${u.lastLogin}</td>
                      <td><span class="badge ${u.status === "Active" ? "badge-success" : "badge-danger"}">${u.status}</span></td>
                      <td><button class="btn btn-sm" onclick="CVH_APP.toggleUserStatus('${u.id}')">${u.status === "Active" ? "Deactivate" : "Activate"}</button></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">Authentication &amp; Login History</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Time</th><th>User</th><th>Event</th><th>IP / Session</th></tr></thead>
              <tbody>
                ${CVH_DATA.loginHistory.map(lh => `
                  <tr><td class="mono small">${lh.time}</td><td class="small"><strong>${lh.user}</strong></td><td class="small">${lh.event}</td><td class="mono small">${lh.ip}<br><span class="muted">${lh.session}</span></td></tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
};

window.CVH_VIEWS.renderMigration = function () {
  return `
    <div class="page-head">
      <div>
        <div class="page-title-row"><h1>Data Migration from Existing Spreadsheets</h1><span class="badge badge-blue">Module 13</span></div>
        <p class="page-desc">Spreadsheet column mapping, data cleansing, import of master &amp; open transaction balances, and CVH reconciliation sign-off.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" onclick="CVH_APP.confirmMigration()">Confirm Reconciliation Sign-off</button>
      </div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Entity Scope</th><th>Source Spreadsheet</th><th>Source</th><th>Cleansed</th><th>Imported</th><th>Status</th></tr></thead>
          <tbody>
            ${CVH_DATA.migrationBatches.map(m => `
              <tr><td><strong>${m.entity}</strong></td><td class="mono small">${m.sheetName}</td><td class="mono">${m.sourceRows}</td><td class="mono">${m.duplicatesRemoved}</td><td class="mono"><strong>${m.importedRows}</strong></td><td><span class="badge ${m.status.includes("Confirmed") ? "badge-success" : "badge-warn"}">${m.status}</span></td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.CVH_VIEWS.renderSystemQa = function () {
  const sq = CVH_DATA.systemQaData;
  return `
    <div class="page-head">
      <div>
        <div class="page-title-row"><h1>System Architecture, Security &amp; QA Readiness</h1><span class="badge badge-blue">Module 14</span></div>
        <p class="page-desc">Proposed Next.js / NestJS / MongoDB / AWS S3 technology stack, QA test matrix, security hardening, and operational training plan.</p>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><span class="card-title">Technology Stack (SOW Section 3)</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Component</th><th>Technology</th><th>Status</th></tr></thead>
            <tbody>${sq.stack.map(st => `<tr><td><strong>${st.component}</strong></td><td class="mono small">${st.tech}</td><td><span class="badge ${st.status === "Configured" ? "badge-success" : "badge-warn"}">${st.status}</span></td></tr>`).join("")}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Security Hardening, Docs &amp; Training</span></div>
        <ul style="padding-left:18px; line-height:1.9;">${sq.securityAndDocs.map(i => `<li>${i}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><span class="card-title">QA &amp; E2E Integration Test Coverage</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Suite</th><th>Scope</th><th>Status</th></tr></thead>
          <tbody>${sq.qaChecks.map(q => `<tr><td><strong>${q.suite}</strong></td><td class="small">${q.scope}</td><td><span class="badge badge-info">${q.status}</span></td></tr>`).join("")}</tbody>
        </table>
      </div>
    </div>
  `;
};
