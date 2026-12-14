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
        <h1>Master Data Directory</h1>
        <p class="page-desc">Manage Suppliers (India, Pakistan, China), US Customers, Products (details &amp; price history), and Salespeople.</p>
      </div>
      <div class="page-actions">
        <input class="input" style="width:220px;" placeholder="Search directory..." value="${state.mdSearch || ""}" oninput="CVH_APP.setMdSearch(this.value)" />
        <button class="btn btn-primary" onclick="CVH_APP.openMasterCreateModal('${tab}')">+ Add ${tab === "suppliers" ? "Supplier" : tab === "customers" ? "Customer" : tab === "products" ? "Product" : "Salesperson"}</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "suppliers" ? "active" : ""}" onclick="CVH_APP.setMdTab('suppliers')">Suppliers (${CVH_DATA.suppliers.length})</button>
      <button class="tab-btn ${tab === "customers" ? "active" : ""}" onclick="CVH_APP.setMdTab('customers')">US Customers (${CVH_DATA.customers.length})</button>
      <button class="tab-btn ${tab === "products" ? "active" : ""}" onclick="CVH_APP.setMdTab('products')">Products (${CVH_DATA.products.length})</button>
      <button class="tab-btn ${tab === "salesreps" ? "active" : ""}" onclick="CVH_APP.setMdTab('salesreps')">Salespeople (${CVH_DATA.salesReps.length})</button>
    </div>

    ${tab === "suppliers" ? `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Manufacturer</th><th>Country</th><th>Categories</th><th>QC Pass Rate</th><th>Status</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${CVH_DATA.suppliers.filter(s => !search || s.name.toLowerCase().includes(search) || s.country.toLowerCase().includes(search)).map(s => `
                <tr>
                  <td><div class="cell-main">${s.name}</div><div class="cell-sub">${s.contacts}</div></td>
                  <td><div class="cell-main">${s.country}</div><div class="cell-sub">${s.city}</div></td>
                  <td>${s.categories.join(", ")}</td>
                  <td><span class="badge badge-success">${s.qcPassRate}</span></td>
                  <td><span class="badge ${s.status === "Active" ? "badge-success" : "badge-danger"}">${s.status}</span></td>
                  <td class="right">
                    <div class="flex-gap" style="justify-content:flex-end;">
                      <button class="btn btn-sm" onclick="CVH_APP.toggleSupplierStatus('${s.id}')">${s.status === "Active" ? "Deactivate" : "Activate"}</button>
                      <button class="btn btn-sm btn-primary" onclick="CVH_APP.openMasterDetailModal('supplier', '${s.id}')">View</button>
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
        <div class="table-wrap">
          <table>
            <thead><tr><th>Company</th><th>US Destination</th><th>Payment Terms</th><th>Orders</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${CVH_DATA.customers.filter(c => !search || c.company.toLowerCase().includes(search)).map(c => {
                const cnt = CVH_DATA.orders.filter(o => o.customerId === c.id).length;
                return `
                  <tr>
                    <td><div class="cell-main">${c.company}</div><div class="cell-sub">${c.contacts}</div></td>
                    <td class="small">${c.destinationType}</td>
                    <td><span class="badge badge-purple">${c.paymentTerms}</span></td>
                    <td class="mono">${cnt}</td>
                    <td class="right"><button class="btn btn-sm btn-primary" onclick="CVH_APP.openMasterDetailModal('customer', '${c.id}')">View</button></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : tab === "products" ? `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Item Code &amp; Name</th><th>Specifications</th><th>Supplier</th><th>Latest Price (${role.canSeeCostMargin ? "Mfg / Sell" : "Selling"})</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${CVH_DATA.products.filter(p => !search || p.name.toLowerCase().includes(search) || p.code.toLowerCase().includes(search)).map(p => {
                const ph = p.priceHistory[0];
                return `
                  <tr>
                    <td><div class="cell-main">${p.name}</div><div class="cell-sub mono">${p.code}</div></td>
                    <td class="small">${p.specs}</td>
                    <td>${p.supplierName}</td>
                    <td class="mono">${ph ? (role.canSeeCostMargin ? `${ph.mfgPrice} &rarr; ${ph.sellingPrice}` : ph.sellingPrice) : "—"}</td>
                    <td class="right"><button class="btn btn-sm btn-primary" onclick="CVH_APP.openMasterDetailModal('product', '${p.id}')">View</button></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Salesperson</th><th>Type</th><th>Contact</th><th>Commission Policy</th><th class="right">Action</th></tr></thead>
            <tbody>
              ${CVH_DATA.salesReps.map(r => `
                <tr>
                  <td><div class="cell-main">${r.name}</div><div class="cell-sub mono">${r.id}</div></td>
                  <td><span class="badge">${r.type}</span></td>
                  <td class="small">${r.email}<br>${r.phone}</td>
                  <td class="small">${r.commissionPolicy}</td>
                  <td class="right"><button class="btn btn-sm btn-primary" onclick="CVH_APP.openMasterDetailModal('salesrep', '${r.id}')">View</button></td>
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
  const tab = state.commsTab || "full-history";
  const fSearch = (state.auditSearch || "").toLowerCase();

  return `
    <div class="page-head">
      <div>
        <h1>Activity History, Alerts &amp; Audit Trail</h1>
        <p class="page-desc">Complete first-to-last chronological history, immutable system audit log, notifications, and email records.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-sm" onclick="CVH_APP.resetDemoData()">Reset Demo Data</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "full-history" ? "active" : ""}" onclick="CVH_APP.setCommsTab('full-history')">Full Lifecycle History (${CVH_DATA.historyEvents.length})</button>
      <button class="tab-btn ${tab === "audit" ? "active" : ""}" onclick="CVH_APP.setCommsTab('audit')">Audit Trail (${CVH_DATA.auditTrail.length})</button>
      <button class="tab-btn ${tab === "notifications" ? "active" : ""}" onclick="CVH_APP.setCommsTab('notifications')">Alerts (${CVH_DATA.notifications.length})</button>
      <button class="tab-btn ${tab === "comms" ? "active" : ""}" onclick="CVH_APP.setCommsTab('comms')">Emails Sent (${CVH_DATA.communicationLog.length})</button>
      <button class="tab-btn ${tab === "templates" ? "active" : ""}" onclick="CVH_APP.setCommsTab('templates')">Email Templates</button>
    </div>

    ${tab === "full-history" ? CVH_VIEWS_360.renderHistoryTimeline(CVH_DATA.historyEvents, state, "System-Wide First-to-Last History") :
      tab === "audit" ? `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Immutable Audit Trail</span>
          <input class="input" style="width:240px;" placeholder="Filter user, action, record..." value="${state.auditSearch || ""}" oninput="CVH_APP.setAuditSearch(this.value)" />
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Record</th><th>Change</th></tr></thead>
            <tbody>
              ${CVH_DATA.auditTrail.filter(a => !fSearch || a.user.toLowerCase().includes(fSearch) || a.record.toLowerCase().includes(fSearch) || a.action.toLowerCase().includes(fSearch)).map(a => `
                <tr>
                  <td class="mono small">${a.time}</td>
                  <td>${a.user}</td>
                  <td><span class="badge ${a.action === "REJECT" ? "badge-danger" : a.action === "APPROVE" ? "badge-success" : "badge-info"}">${a.action}</span></td>
                  <td class="mono"><strong>${a.record}</strong></td>
                  <td class="small"><span class="muted">${a.prevVal}</span> &rarr; <strong>${a.newVal}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : tab === "notifications" ? `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>Type</th><th>Target Role</th><th>Alert Details</th></tr></thead>
            <tbody>
              ${CVH_DATA.notifications.map(n => `
                <tr><td class="small muted">${n.time}</td><td><span class="badge badge-warn">${n.type}</span></td><td><strong>${n.targetRole}</strong></td><td><div class="cell-main">${n.title}</div><div class="cell-sub">${n.detail}</div></td></tr>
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
                <tr><td class="mono small">${c.date}</td><td class="mono">${c.record}</td><td><span class="badge">${c.channel}</span></td><td class="small">${c.fromTo}</td><td><div class="cell-main">${c.subject}</div><div class="cell-sub mono">${c.attachment}</div></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Template Name</th><th>Subject Line</th><th>Dynamic Fields</th></tr></thead>
            <tbody>
              ${CVH_DATA.emailTemplates.map(t => `
                <tr><td><strong>${t.name}</strong></td><td class="small">${t.subject}</td><td class="mono small muted">${t.variables}</td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;
};

window.CVH_VIEWS.renderAdminRbac = function (state) {
  const tab = state.adminTab || "roles";
  const selectedRoleId = state.rbacRoleId || "sales";
  const editRole = CVH_DATA.roles.find(r => r.id === selectedRoleId) || CVH_DATA.roles[0];
  const pages = [
    { key: "dashboard", label: "Dashboard & Reports" },
    { key: "approvals", label: "COO Approvals" },
    { key: "enquiries", label: "1. Customer Enquiries & Quotations" },
    { key: "costing", label: "2. Supplier Quotes & Costing" },
    { key: "orders", label: "4. Orders & Supplier POs" },
    { key: "production-qc", label: "5. Production & QC" },
    { key: "shipping", label: "6. Shipping & Port Docs" },
    { key: "payments", label: "7. Payments & Commissions" },
    { key: "master-data", label: "Master Data" },
    { key: "comms-audit", label: "History & Audit Trail" },
    { key: "admin-rbac", label: "Admin, Users & Migration" }
  ];

  return `
    <div class="page-head">
      <div>
        <h1>Administration, Roles &amp; System</h1>
        <p class="page-desc">Configure users, dynamic roles &amp; permissions, spreadsheet data migration, and platform security.</p>
      </div>
      <div class="page-actions">
        <button class="btn" onclick="CVH_APP.openCreateRoleModal()">+ Create Role</button>
        <button class="btn btn-primary" onclick="CVH_APP.openCreateUserModal()">+ Create User</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${tab === "roles" ? "active" : ""}" onclick="CVH_APP.setAdminTab('roles')">Users &amp; Permissions</button>
      <button class="tab-btn ${tab === "migration" ? "active" : ""}" onclick="CVH_APP.setAdminTab('migration')">Spreadsheet Data Migration</button>
      <button class="tab-btn ${tab === "system" ? "active" : ""}" onclick="CVH_APP.setAdminTab('system')">Architecture, Security &amp; QA</button>
    </div>

    ${tab === "roles" ? `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Role Permission Matrix</span>
            <select class="select" style="width:auto;" onchange="CVH_APP.selectRbacRole(this.value)">
              ${CVH_DATA.roles.map(r => `<option value="${r.id}" ${r.id === editRole.id ? "selected" : ""}>${r.name}</option>`).join("")}
            </select>
          </div>
          <div class="banner" style="margin-bottom:12px;">
            <div><strong>${editRole.name}</strong></div>
            <div class="flex-gap">
              <label class="small"><input type="checkbox" ${editRole.canSeeCostMargin ? "checked" : ""} onchange="CVH_APP.toggleRoleFlag('${editRole.id}', 'canSeeCostMargin', this.checked)" /> View Cost/Margin</label>
              <label class="small"><input type="checkbox" ${editRole.canApproveReject ? "checked" : ""} onchange="CVH_APP.toggleRoleFlag('${editRole.id}', 'canApproveReject', this.checked)" /> COO Approve/Reject</label>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Screen</th><th>View</th><th>Add</th><th>Edit</th><th>Delete</th></tr></thead>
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

        <div class="card">
          <div class="card-header"><span class="card-title">System Users (${CVH_DATA.users.length})</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Role</th><th>Status</th><th class="right">Action</th></tr></thead>
              <tbody>
                ${CVH_DATA.users.map(u => {
                  const r = CVH_DATA.roles.find(x => x.id === u.roleId);
                  return `
                    <tr>
                      <td><div class="cell-main">${u.name}</div><div class="cell-sub">${u.email}</div></td>
                      <td><span class="badge">${r ? r.name : u.roleId}</span></td>
                      <td><span class="badge ${u.status === "Active" ? "badge-success" : "badge-danger"}">${u.status}</span></td>
                      <td class="right"><button class="btn btn-sm" onclick="CVH_APP.toggleUserStatus('${u.id}')">${u.status === "Active" ? "Deactivate" : "Activate"}</button></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ` : tab === "migration" ? `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Spreadsheet Migration &amp; Reconciliation</span>
          <button class="btn btn-sm btn-primary" onclick="CVH_APP.confirmMigration()">Confirm Reconciliation</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Data Entity</th><th>Spreadsheet</th><th>Source Rows</th><th>Imported</th><th>Status</th></tr></thead>
            <tbody>
              ${CVH_DATA.migrationBatches.map(m => `
                <tr><td><strong>${m.entity}</strong></td><td class="mono small">${m.sheetName}</td><td class="mono">${m.sourceRows}</td><td class="mono">${m.importedRows}</td><td><span class="badge ${m.status.includes("Confirmed") ? "badge-success" : "badge-warn"}">${m.status}</span></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Platform Stack</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Component</th><th>Technology</th><th>Status</th></tr></thead>
              <tbody>${CVH_DATA.systemQaData.stack.map(st => `<tr><td><strong>${st.component}</strong></td><td class="mono small">${st.tech}</td><td><span class="badge ${st.status === "Configured" ? "badge-success" : "badge-warn"}">${st.status}</span></td></tr>`).join("")}</tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Security &amp; QA Readiness</span></div>
          <ul style="padding-left:18px; line-height:1.9;">${CVH_DATA.systemQaData.securityAndDocs.map(i => `<li>${i}</li>`).join("")}</ul>
        </div>
      </div>
    `}
  `;
};
