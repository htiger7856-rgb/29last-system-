/* ============================================================
   Asad Software Engineer — Billing System
   app.js  — localStorage + Invoice History + Company Profiles
   ============================================================ */

const DEFAULT_PRODUCTS = [
  { id:1, name:'Mxn Cap',        rate:3.00 },
  { id:2, name:'Asilix 250mg',   rate:5.00 },
  { id:3, name:'Asilix 500mg',   rate:7.00 },
  { id:4, name:'Atiza 5mg Tab',  rate:2.00 },
  { id:5, name:'Voren 50mg Cap', rate:3.50 },
  { id:6, name:'Losanta DIU',    rate:2.00 },
  { id:7, name:'Losanta 50mg',   rate:2.00 },
  { id:8, name:'Jysk-P Tab',     rate:3.00 },
  { id:9, name:'Jysk Cap',       rate:3.00 },
];

const DEFAULT_COMPANY = { id:1, name:'Asad Software Engineer', headOffice:'Lahore', branch:'Lahore' };

let products       = [];
let nextProductId  = 10;
let editingProductId = null;

let invoiceItems   = [];
let nextItemId     = 1;

let invoiceHistory = [];   // saved invoices
let nextInvHistId  = 1;
let viewingInvId   = null; // for modal

let companies          = [];
let nextCompanyId      = 2;
let activeCompanyId    = 1;
let editingCompanyId   = null;

/* ════════════════════════════════════════
   LOCALSTORAGE
   ════════════════════════════════════════ */
function saveData() {
  ls('asad_products',    JSON.stringify(products));
  ls('asad_nextProdId',  nextProductId);
  ls('asad_invItems',    JSON.stringify(invoiceItems));
  ls('asad_nextItemId',  nextItemId);
  ls('asad_invCustomer', $v('inv-customer'));
  ls('asad_invNumber',   $v('inv-number'));
  ls('asad_invDate',     $v('inv-date'));
  ls('asad_invTax',      $v('inv-global-tax'));
  ls('asad_history',     JSON.stringify(invoiceHistory));
  ls('asad_nextHistId',  nextInvHistId);
  ls('asad_companies',   JSON.stringify(companies));
  ls('asad_nextCompId',  nextCompanyId);
  ls('asad_activeComp',  activeCompanyId);
}

function loadData() {
  try {
    products       = JSON.parse(localStorage.getItem('asad_products'))  || [...DEFAULT_PRODUCTS];
    nextProductId  = +localStorage.getItem('asad_nextProdId')           || 10;
    invoiceItems   = JSON.parse(localStorage.getItem('asad_invItems'))  || [];
    nextItemId     = +localStorage.getItem('asad_nextItemId')           || 1;
    invoiceHistory = JSON.parse(localStorage.getItem('asad_history'))   || [];
    nextInvHistId  = +localStorage.getItem('asad_nextHistId')           || 1;
    companies      = JSON.parse(localStorage.getItem('asad_companies')) || [DEFAULT_COMPANY];
    nextCompanyId  = +localStorage.getItem('asad_nextCompId')           || 2;
    activeCompanyId= +localStorage.getItem('asad_activeComp')           || 1;
  } catch(e) {
    products = [...DEFAULT_PRODUCTS];
    companies = [DEFAULT_COMPANY];
  }
}

function ls(k,v) { localStorage.setItem(k, v); }
function $v(id)  { return document.getElementById(id).value; }
function $(id)   { return document.getElementById(id); }

/* ════════════════════════════════════════
   INIT
   ════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  loadData();

  const today = new Date().toISOString().split('T')[0];
  $('inv-date').value     = localStorage.getItem('asad_invDate')     || today;
  $('inv-number').value   = localStorage.getItem('asad_invNumber')   || 'INV-001';
  $('inv-customer').value = localStorage.getItem('asad_invCustomer') || '';
  $('inv-global-tax').value = localStorage.getItem('asad_invTax')   || '0';

  $('inv-product').addEventListener('change', function() {
    const p = products.find(x => x.id === +this.value);
    $('inv-rate').value = p ? p.rate : '';
  });

  ['inv-customer','inv-number','inv-date','inv-global-tax'].forEach(id => {
    $(id).addEventListener('input', saveData);
  });

  updateHeaderCompany();
  renderProducts();
  populateProductSelect();
  renderInvoiceItems();
  calcTotals();
  renderHistory();
  renderCompanies();
});

/* ════════════════════════════════════════
   TABS
   ════════════════════════════════════════ */
function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  $('tab-btn-' + tab).classList.add('active');
  $('section-' + tab).classList.add('active');
  if (tab === 'invoice') populateProductSelect();
}

/* ════════════════════════════════════════
   COMPANY HELPERS
   ════════════════════════════════════════ */
function activeCompany() {
  return companies.find(c => c.id === activeCompanyId) || DEFAULT_COMPANY;
}

function updateHeaderCompany() {
  const c = activeCompany();
  $('header-company-name').textContent    = c.name;
  $('header-company-address').innerHTML   = `Head Office: ${c.headOffice} &nbsp;|&nbsp; Branch: ${c.branch}`;
  $('active-profile-badge').innerHTML     = `<span class="badge" style="background:rgba(255,255,255,0.25);color:#fff;font-size:11px;border:1px solid rgba(255,255,255,0.4);">🏢 ${c.name}</span>`;
}

/* ════════════════════════════════════════
   PRODUCTS
   ════════════════════════════════════════ */
function renderProducts() {
  $('prod-count').textContent = products.length;
  const wrap = $('prod-table-wrap');
  if (!products.length) { wrap.innerHTML = '<div class="empty-state">Koi product nahi.</div>'; return; }
  wrap.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Product</th><th>Rate (PKR)</th><th>Actions</th></tr></thead>
    <tbody>${products.map((p,i) => `<tr>
      <td style="color:var(--text-muted)">${i+1}</td>
      <td>${esc(p.name)}</td>
      <td>PKR ${p.rate.toFixed(2)}</td>
      <td><div class="actions-cell">
        <button class="btn btn-outline btn-sm" onclick="editProduct(${p.id})">&#9999; Edit</button>
        <button class="btn btn-sm" style="color:var(--red);border-color:var(--red);" onclick="deleteProduct(${p.id})">&#128465; Delete</button>
      </div></td></tr>`).join('')}
    </tbody></table></div>`;
}

function saveProduct() {
  const name = $('prod-name').value.trim();
  const rate = parseFloat($('prod-rate').value);
  if (!name)                    { alert('Product ka naam bharo!'); return; }
  if (isNaN(rate) || rate <= 0) { alert('Sahi rate bharo!'); return; }
  if (editingProductId !== null) {
    const p = products.find(x => x.id === editingProductId);
    if (p) { p.name = name; p.rate = rate; }
    editingProductId = null;
    $('prod-form-title').textContent = '➕ Naya Product Add Karo';
    $('cancel-btn').style.display = 'none';
  } else {
    products.push({ id: nextProductId++, name, rate });
  }
  $('prod-name').value = ''; $('prod-rate').value = '';
  renderProducts(); saveData();
}

function editProduct(id) {
  const p = products.find(x => x.id === id); if (!p) return;
  editingProductId = id;
  $('prod-name').value = p.name; $('prod-rate').value = p.rate;
  $('prod-form-title').textContent = '✏️ Product Edit Karo';
  $('cancel-btn').style.display = 'inline-block';
  window.scrollTo({ top:0, behavior:'smooth' });
}

function cancelEdit() {
  editingProductId = null;
  $('prod-name').value = ''; $('prod-rate').value = '';
  $('prod-form-title').textContent = '➕ Naya Product Add Karo';
  $('cancel-btn').style.display = 'none';
}

function deleteProduct(id) {
  if (!confirm('Yeh product delete karna chahte ho?')) return;
  products = products.filter(x => x.id !== id);
  renderProducts(); saveData();
}

/* ════════════════════════════════════════
   INVOICE ITEMS
   ════════════════════════════════════════ */
function populateProductSelect() {
  const sel = $('inv-product'), cur = sel.value;
  sel.innerHTML = '<option value="">-- Product chunno --</option>' +
    products.map(p => `<option value="${p.id}">${esc(p.name)} (PKR ${p.rate.toFixed(2)})</option>`).join('');
  sel.value = cur;
}

function addInvItem() {
  const pid   = +$('inv-product').value;
  const rate  = parseFloat($('inv-rate').value);
  const qty   = parseInt($('inv-qty').value);
  const disc1 = parseFloat($('inv-item-discount1').value) || 0;
  const disc2 = parseFloat($('inv-item-discount2').value) || 0;
  if (!pid)                     { alert('Pehle product chunno!'); return; }
  if (isNaN(rate) || rate <= 0) { alert('Rate sahi bharo!'); return; }
  if (isNaN(qty)  || qty  <= 0) { alert('Quantity sahi bharo!'); return; }
  const p = products.find(x => x.id === pid);
  invoiceItems.push({ id: nextItemId++, name: p ? p.name : 'Unknown', rate, qty, disc1, disc2, tax:0 });
  $('inv-product').value = ''; $('inv-rate').value = '';
  $('inv-qty').value = ''; $('inv-item-discount1').value = '0'; $('inv-item-discount2').value = '0';
  renderInvoiceItems(); calcTotals(); saveData();
}

// Each item has TWO completely independent discount calculations on the
// same base (Rate x Qty): Disc1 -> Total1, Disc2 -> Total2. They are tracked
// and reported SEPARATELY everywhere (table, PDF, summary) and NEVER merged
// into one figure — there are always two separate grand totals: Grand Total 1
// and Grand Total 2.
function itemNet(it) {
  const base     = it.rate * it.qty;
  const discAmt1 = base * (it.disc1 || 0) / 100;
  const total1   = base - discAmt1;
  const discAmt2 = base * (it.disc2 || 0) / 100;
  const total2   = base - discAmt2;
  return { base, discAmt1, total1, discAmt2, total2 };
}

function editInvItem(id) {
  const item = invoiceItems.find(x => x.id === id); if (!item) return;
  const nr = parseFloat(prompt('Naya rate (PKR):', item.rate));
  if (!isNaN(nr) && nr > 0) item.rate = nr;
  const nq = parseInt(prompt('Nayi quantity:', item.qty));
  if (!isNaN(nq) && nq > 0) item.qty = nq;
  const nd1 = parseFloat(prompt('Disc1 % (0-100):', item.disc1 || 0));
  if (!isNaN(nd1) && nd1 >= 0) item.disc1 = Math.min(nd1, 100);
  const nd2 = parseFloat(prompt('Disc2 % (0-100):', item.disc2 || 0));
  if (!isNaN(nd2) && nd2 >= 0) item.disc2 = Math.min(nd2, 100);
  renderInvoiceItems(); calcTotals(); saveData();
}

function deleteInvItem(id) {
  invoiceItems = invoiceItems.filter(x => x.id !== id);
  renderInvoiceItems(); calcTotals(); saveData();
}

function renderInvoiceItems() {
  const wrap = $('inv-table-wrap');
  if (!invoiceItems.length) { wrap.innerHTML = '<div class="empty-state">Koi item nahi.</div>'; return; }
  wrap.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>Product</th><th>Rate</th><th>Qty</th><th>Disc1%</th><th>Total1</th><th>Disc2%</th><th>Total2</th><th>Actions</th></tr></thead>
    <tbody>${invoiceItems.map(it => {
      const n = itemNet(it); const hd1 = (it.disc1||0) > 0; const hd2 = (it.disc2||0) > 0;
      return `<tr>
        <td>${esc(it.name)}</td><td>${it.rate.toFixed(2)}</td><td>${it.qty}</td>
        <td>${hd1 ? `<span class="pill pill-red">${it.disc1}%</span>` : '<span style="color:var(--text-muted)">—</span>'}</td>
        <td><strong>${n.total1.toFixed(2)}</strong></td>
        <td>${hd2 ? `<span class="pill pill-amber">${it.disc2}%</span>` : '<span style="color:var(--text-muted)">—</span>'}</td>
        <td><strong>${n.total2.toFixed(2)}</strong></td>
        <td><div class="actions-cell">
          <button class="btn btn-outline btn-sm" onclick="editInvItem(${it.id})">&#9999; Edit</button>
          <button class="btn btn-sm" style="color:var(--red);border-color:var(--red);" onclick="deleteInvItem(${it.id})">&#128465; Del</button>
        </div></td></tr>`;
    }).join('')}</tbody></table></div>`;
}

/* ════════════════════════════════════════
   TOTALS
   ════════════════════════════════════════ */
function calcTotals() {
  let totalDisc1 = 0, totalDisc2 = 0, totalNet1 = 0, totalNet2 = 0;
  invoiceItems.forEach(it => {
    const n = itemNet(it);
    totalDisc1 += n.discAmt1;
    totalDisc2 += n.discAmt2;
    totalNet1  += n.total1;
    totalNet2  += n.total2;
  });
  const taxPct  = parseFloat($('inv-global-tax').value) || 0;
  const taxAmt1 = totalNet1 * taxPct / 100;
  const taxAmt2 = totalNet2 * taxPct / 100;
  const grand1  = totalNet1 + taxAmt1;
  const grand2  = totalNet2 + taxAmt2;

  let html = '<div class="summary-box-inner">';
  html += '<div class="summary-block-label" style="color:var(--red);">Discount 1 Total</div>';
  if (totalDisc1 > 0) html += sRow('Disc1 Amount', `- PKR ${totalDisc1.toFixed(2)}`, 'discount');
  if (taxPct > 0)     html += sRow(`Tax (${taxPct}%)`, `+ PKR ${taxAmt1.toFixed(2)}`, 'tax-row');
  html += sRow('Grand Total 1', `PKR ${grand1.toFixed(2)}`, 'grand');
  html += '<div class="summary-divider"></div>';
  html += '<div class="summary-block-label" style="color:var(--amber);">Discount 2 Total</div>';
  if (totalDisc2 > 0) html += sRow('Disc2 Amount', `- PKR ${totalDisc2.toFixed(2)}`, 'discount');
  if (taxPct > 0)     html += sRow(`Tax (${taxPct}%)`, `+ PKR ${taxAmt2.toFixed(2)}`, 'tax-row');
  html += sRow('Grand Total 2', `PKR ${grand2.toFixed(2)}`, 'grand');
  html += '</div>';
  $('summary-box').innerHTML = html;
  return { totalDisc1, totalDisc2, totalNet1, totalNet2, taxPct, taxAmt1, taxAmt2, grand1, grand2 };
}
function sRow(l,v,c) { return `<div class="summary-row ${c}"><span>${l}</span><span>${v}</span></div>`; }

/* ════════════════════════════════════════
   CLEAR INVOICE
   ════════════════════════════════════════ */
function clearInvoice() {
  if (!confirm('Invoice clear karna chahte ho?')) return;
  invoiceItems = [];
  renderInvoiceItems(); $('summary-box').innerHTML = ''; saveData();
}

/* ════════════════════════════════════════
   INVOICE HISTORY — SAVE
   ════════════════════════════════════════ */
function saveInvoiceToHistory() {
  if (!invoiceItems.length) { alert('Invoice mein koi item nahi!'); return; }
  const totals = calcTotals();
  const comp   = activeCompany();
  const inv = {
    id:          nextInvHistId++,
    companyName: comp.name,
    companyHead: comp.headOffice,
    companyBranch: comp.branch,
    customer:    $v('inv-customer'),
    number:      $v('inv-number'),
    date:        $v('inv-date'),
    tax:         parseFloat($v('inv-global-tax')) || 0,
    items:       JSON.parse(JSON.stringify(invoiceItems)),
    totals:      totals,
    savedAt:     new Date().toLocaleString('ur-PK'),
  };
  invoiceHistory.unshift(inv);
  saveData();
  renderHistory();
  alert(`Invoice "${inv.number}" history mein save ho gayi! ✅`);
}

/* ════════════════════════════════════════
   INVOICE HISTORY — RENDER
   ════════════════════════════════════════ */
function renderHistory() {
  $('history-count').textContent = invoiceHistory.length;
  const wrap = $('history-table-wrap');
  if (!invoiceHistory.length) { wrap.innerHTML = '<div class="empty-state">Koi saved invoice nahi.</div>'; return; }
  wrap.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Invoice #</th><th>Customer</th><th>Date</th><th>Amount</th><th>Company</th><th>Actions</th></tr></thead>
    <tbody>${invoiceHistory.map((inv,i) => `<tr>
      <td style="color:var(--text-muted)">${i+1}</td>
      <td><strong>${esc(inv.number)}</strong></td>
      <td>${esc(inv.customer) || '<span style="color:var(--text-muted)">—</span>'}</td>
      <td>${inv.date || '—'}</td>
      <td><span style="color:var(--text-muted);font-size:11px;">GT1</span> <strong style="color:var(--green-dark)">PKR ${inv.totals.grand1.toFixed(2)}</strong> &nbsp; <span style="color:var(--text-muted);font-size:11px;">GT2</span> <strong style="color:var(--amber)">PKR ${inv.totals.grand2.toFixed(2)}</strong></td>
      <td><span style="font-size:12px;color:var(--text-secondary)">${esc(inv.companyName)}</span></td>
      <td><div class="actions-cell">
        <button class="btn btn-outline btn-sm" onclick="viewHistoryInvoice(${inv.id})">&#128065; View</button>
        <button class="btn btn-sm" style="color:var(--red);border-color:var(--red);" onclick="confirmDeleteHistory(${inv.id})">&#128465; Del</button>
      </div></td></tr>`).join('')}
    </tbody></table></div>`;
}

/* ════════════════════════════════════════
   HISTORY MODAL
   ════════════════════════════════════════ */
function viewHistoryInvoice(id) {
  const inv = invoiceHistory.find(x => x.id === id); if (!inv) return;
  viewingInvId = id;
  let html = `<div style="margin-bottom:1rem;">
    <p style="font-size:16px;font-weight:600;">${esc(inv.companyName)}</p>
    <p style="font-size:12px;color:var(--text-secondary)">Head Office: ${esc(inv.companyHead)} | Branch: ${esc(inv.companyBranch)}</p>
    <div style="display:flex;gap:1rem;margin-top:8px;font-size:13px;color:var(--text-secondary);">
      <span>Invoice #: <strong>${esc(inv.number)}</strong></span>
      <span>Customer: <strong>${esc(inv.customer)||'—'}</strong></span>
      <span>Date: <strong>${inv.date||'—'}</strong></span>
    </div>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Product</th><th>Rate</th><th>Qty</th><th>Disc1%</th><th>Total1</th><th>Disc2%</th><th>Total2</th></tr></thead>
    <tbody>${inv.items.map(it => {
      const n = itemNet(it);
      return `<tr><td>${esc(it.name)}</td><td>${it.rate.toFixed(2)}</td><td>${it.qty}</td>
        <td>${(it.disc1||0)>0?`<span class="pill pill-red">${it.disc1}%</span>`:'—'}</td>
        <td><strong>${n.total1.toFixed(2)}</strong></td>
        <td>${(it.disc2||0)>0?`<span class="pill pill-amber">${it.disc2}%</span>`:'—'}</td>
        <td><strong>${n.total2.toFixed(2)}</strong></td></tr>`;
    }).join('')}</tbody></table></div>
  <div class="summary-box-inner" style="margin-top:1rem;">
    <div class="summary-block-label" style="color:var(--red);">Discount 1 Total</div>
    ${inv.totals.totalDisc1>0 ? sRow('Disc1 Amount',`- PKR ${inv.totals.totalDisc1.toFixed(2)}`,'discount') : ''}
    ${inv.totals.taxPct>0 ? sRow(`Tax (${inv.totals.taxPct}%)`,`+ PKR ${inv.totals.taxAmt1.toFixed(2)}`,'tax-row') : ''}
    ${sRow('Grand Total 1',`PKR ${inv.totals.grand1.toFixed(2)}`,'grand')}
    <div class="summary-divider"></div>
    <div class="summary-block-label" style="color:var(--amber);">Discount 2 Total</div>
    ${inv.totals.totalDisc2>0 ? sRow('Disc2 Amount',`- PKR ${inv.totals.totalDisc2.toFixed(2)}`,'discount') : ''}
    ${inv.totals.taxPct>0 ? sRow(`Tax (${inv.totals.taxPct}%)`,`+ PKR ${inv.totals.taxAmt2.toFixed(2)}`,'tax-row') : ''}
    ${sRow('Grand Total 2',`PKR ${inv.totals.grand2.toFixed(2)}`,'grand')}
  </div>
  <p style="font-size:11px;color:var(--text-muted);margin-top:8px;">Saved: ${inv.savedAt}</p>`;
  $('modal-content').innerHTML = html;
  $('history-modal').style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function closeHistoryModal() {
  $('history-modal').style.display = 'none';
  document.body.style.overflow = '';
  viewingInvId = null;
}

function confirmDeleteHistory(id) {
  if (!confirm('Yeh invoice history se delete karna chahte ho?')) return;
  invoiceHistory = invoiceHistory.filter(x => x.id !== id);
  saveData(); renderHistory(); closeHistoryModal();
}

function deleteHistoryInvoice() {
  if (viewingInvId) confirmDeleteHistory(viewingInvId);
}

/* ════════════════════════════════════════
   HISTORY PDF
   ════════════════════════════════════════ */
function downloadHistoryPDF() {
  if (!viewingInvId) return;
  const inv = invoiceHistory.find(x => x.id === viewingInvId); if (!inv) return;
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('PDF library load nahi hui. Page ko reload kar ke dobara try karo. Agar masla rahay to internet connection check karo.');
    return;
  }
  try {
    generatePDF(inv.companyName, inv.companyHead, inv.companyBranch,
      inv.customer, inv.number, inv.date, inv.items, inv.totals, inv.totals.taxPct);
  } catch (err) {
    console.error('PDF generation error:', err);
    alert('PDF banate waqt error aa gaya: ' + err.message);
  }
}

/* ════════════════════════════════════════
   COMPANIES
   ════════════════════════════════════════ */
function renderCompanies() {
  $('comp-count').textContent = companies.length;
  const wrap = $('comp-table-wrap');
  if (!companies.length) { wrap.innerHTML = '<div class="empty-state">Koi company nahi.</div>'; return; }
  wrap.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Company</th><th>Head Office</th><th>Branch</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${companies.map((c,i) => `<tr>
      <td style="color:var(--text-muted)">${i+1}</td>
      <td><strong>${esc(c.name)}</strong></td>
      <td>${esc(c.headOffice)}</td>
      <td>${esc(c.branch)}</td>
      <td>${c.id===activeCompanyId
        ? '<span class="badge" style="background:var(--green-light);color:var(--green-dark);">✅ Active</span>'
        : `<button class="btn btn-outline btn-sm" onclick="setActiveCompany(${c.id})">Set Active</button>`
      }</td>
      <td><div class="actions-cell">
        <button class="btn btn-outline btn-sm" onclick="editCompany(${c.id})">&#9999; Edit</button>
        <button class="btn btn-sm" style="color:var(--red);border-color:var(--red);" onclick="deleteCompany(${c.id})">&#128465; Del</button>
      </div></td></tr>`).join('')}
    </tbody></table></div>`;
}

function saveCompany() {
  const name = $('comp-name').value.trim();
  const head = $('comp-head-office').value.trim();
  const branch = $('comp-branch').value.trim();
  if (!name) { alert('Company naam bharo!'); return; }
  if (!head) { alert('Head office bharo!'); return; }
  if (editingCompanyId !== null) {
    const c = companies.find(x => x.id === editingCompanyId);
    if (c) { c.name = name; c.headOffice = head; c.branch = branch || head; }
    editingCompanyId = null;
    $('comp-form-title').textContent = '➕ Naya Company Profile';
    $('comp-cancel-btn').style.display = 'none';
  } else {
    const newComp = { id: nextCompanyId++, name, headOffice: head, branch: branch || head };
    companies.push(newComp);
  }
  $('comp-name').value = ''; $('comp-head-office').value = ''; $('comp-branch').value = '';
  renderCompanies(); updateHeaderCompany(); saveData();
}

function editCompany(id) {
  const c = companies.find(x => x.id === id); if (!c) return;
  editingCompanyId = id;
  $('comp-name').value = c.name; $('comp-head-office').value = c.headOffice; $('comp-branch').value = c.branch;
  $('comp-form-title').textContent = '✏️ Company Edit Karo';
  $('comp-cancel-btn').style.display = 'inline-block';
  window.scrollTo({ top:0, behavior:'smooth' });
}

function cancelCompanyEdit() {
  editingCompanyId = null;
  $('comp-name').value = ''; $('comp-head-office').value = ''; $('comp-branch').value = '';
  $('comp-form-title').textContent = '➕ Naya Company Profile';
  $('comp-cancel-btn').style.display = 'none';
}

function deleteCompany(id) {
  if (companies.length === 1) { alert('Kam az kam ek company honi chahiye!'); return; }
  if (!confirm('Yeh company delete karna chahte ho?')) return;
  companies = companies.filter(x => x.id !== id);
  if (activeCompanyId === id) { activeCompanyId = companies[0].id; }
  renderCompanies(); updateHeaderCompany(); saveData();
}

function setActiveCompany(id) {
  activeCompanyId = id;
  renderCompanies(); updateHeaderCompany(); saveData();
  alert(`"${activeCompany().name}" active ho gayi! Ab nai invoices is company ke naam par hongii.`);
}

/* ════════════════════════════════════════
   PDF GENERATOR (shared)
   ════════════════════════════════════════ */
function downloadInvoicePDF() {
  if (!invoiceItems.length) { alert('Invoice mein koi item nahi!'); return; }
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('PDF library load nahi hui. Page ko reload kar ke dobara try karo. Agar masla rahay to internet connection check karo.');
    return;
  }
  try {
    const totals = calcTotals();
    const comp   = activeCompany();
    generatePDF(comp.name, comp.headOffice, comp.branch,
      $v('inv-customer'), $v('inv-number'), $v('inv-date'),
      invoiceItems, totals, totals.taxPct);
  } catch (err) {
    console.error('PDF generation error:', err);
    alert('PDF banate waqt error aa gaya: ' + err.message);
  }
}

function generatePDF(compName, compHead, compBranch, customer, invNum, invDate, items, totals, taxPct) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit:'mm', format:'a4' });
  const pw = 210, mar = 20; let y = 22;

  doc.setFont('helvetica','bold'); doc.setFontSize(20); doc.setTextColor(26,26,46);
  doc.text(compName, pw/2, y, {align:'center'}); y += 8;
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(100,116,139);
  doc.text(`Head Office: ${compHead}   |   Branch: ${compBranch}`, pw/2, y, {align:'center'}); y += 10;
  doc.setDrawColor(226,232,240); doc.setLineWidth(0.4); doc.line(mar,y,pw-mar,y); y += 8;

  doc.setFont('helvetica','bold'); doc.setFontSize(15); doc.setTextColor(26,26,46);
  doc.text('INVOICE', pw/2, y, {align:'center'}); y += 10;

  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(71,85,105);
  if (customer) doc.text(`Customer: ${customer}`, mar, y);
  if (invNum)   doc.text(`Invoice #: ${invNum}`, pw/2, y, {align:'center'});
  if (invDate)  doc.text(`Date: ${invDate}`, pw-mar, y, {align:'right'});
  y += 10;

  const cols = [
    {l:'Product', x:mar,      w:46, a:'left' },
    {l:'Rate',    x:mar+46,   w:18, a:'right'},
    {l:'Qty',     x:mar+64,   w:14, a:'right'},
    {l:'Disc1',   x:mar+78,   w:16, a:'right'},
    {l:'Total1',  x:mar+94,   w:24, a:'right'},
    {l:'Disc2',   x:mar+118,  w:16, a:'right'},
    {l:'Total2',  x:mar+134,  w:24, a:'right'},
  ];
  doc.setFillColor(241,245,249); doc.rect(mar,y-5,pw-2*mar,9,'F');
  doc.setFont('helvetica','bold'); doc.setFontSize(8.5); doc.setTextColor(71,85,105);
  cols.forEach(c => { if(c.a==='left') doc.text(c.l,c.x+2,y); else doc.text(c.l,c.x+c.w,y,{align:'right'}); });
  y+=5; doc.setDrawColor(203,213,225); doc.line(mar,y,pw-mar,y); y+=5;
  doc.setFont('helvetica','normal'); doc.setFontSize(9);

  items.forEach((it,idx) => {
    if (idx%2===1) { doc.setFillColor(248,250,252); doc.rect(mar,y-4,pw-2*mar,8,'F'); }
    const n = itemNet(it);
    doc.setTextColor(26,26,46);
    doc.text(it.name, cols[0].x+2, y);
    doc.text(it.rate.toFixed(2), cols[1].x+cols[1].w, y, {align:'right'});
    doc.text(it.qty.toString(),  cols[2].x+cols[2].w, y, {align:'right'});
    if ((it.disc1||0)>0) { doc.setTextColor(226,75,74);  doc.text(`${it.disc1}%`, cols[3].x+cols[3].w, y, {align:'right'}); }
    else                 { doc.setTextColor(180,180,180); doc.text('-', cols[3].x+cols[3].w, y, {align:'right'}); }
    doc.setTextColor(26,26,46); doc.text(n.total1.toFixed(2), cols[4].x+cols[4].w, y, {align:'right'});
    if ((it.disc2||0)>0) { doc.setTextColor(186,117,23); doc.text(`${it.disc2}%`, cols[5].x+cols[5].w, y, {align:'right'}); }
    else                 { doc.setTextColor(180,180,180); doc.text('-', cols[5].x+cols[5].w, y, {align:'right'}); }
    doc.setTextColor(26,26,46); doc.text(n.total2.toFixed(2), cols[6].x+cols[6].w, y, {align:'right'});
    y += 8; if (y > 255) { doc.addPage(); y = 20; }
  });

  if (y + 95 > 280) { doc.addPage(); y = 25; }
  y+=2; doc.setDrawColor(203,213,225); doc.line(mar,y,pw-mar,y); y+=8;
  const lx = pw-mar-70, vx = pw-mar;

  doc.setFont('helvetica','bold'); doc.setFontSize(9.5); doc.setTextColor(226,75,74);
  doc.text('DISCOUNT 1 TOTAL', lx, y); y+=7;
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(71,85,105);
  if (totals.totalDisc1 > 0) {
    doc.setTextColor(226,75,74);
    doc.text('Disc1 Amount:', lx, y); doc.text(`- PKR ${totals.totalDisc1.toFixed(2)}`, vx, y, {align:'right'}); y+=7;
  }
  if (taxPct > 0) {
    doc.setTextColor(124,92,224);
    doc.text(`Tax (${taxPct}%):`, lx, y); doc.text(`+ PKR ${totals.taxAmt1.toFixed(2)}`, vx, y, {align:'right'}); y+=7;
  }
  doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(11,122,90);
  doc.text('Grand Total 1:', lx, y); doc.text(`PKR ${totals.grand1.toFixed(2)}`, vx, y, {align:'right'}); y+=12;

  doc.setFont('helvetica','bold'); doc.setFontSize(9.5); doc.setTextColor(186,117,23);
  doc.text('DISCOUNT 2 TOTAL', lx, y); y+=7;
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(71,85,105);
  if (totals.totalDisc2 > 0) {
    doc.setTextColor(186,117,23);
    doc.text('Disc2 Amount:', lx, y); doc.text(`- PKR ${totals.totalDisc2.toFixed(2)}`, vx, y, {align:'right'}); y+=7;
  }
  if (taxPct > 0) {
    doc.setTextColor(124,92,224);
    doc.text(`Tax (${taxPct}%):`, lx, y); doc.text(`+ PKR ${totals.taxAmt2.toFixed(2)}`, vx, y, {align:'right'}); y+=7;
  }
  doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(199,138,16);
  doc.text('Grand Total 2:', lx, y); doc.text(`PKR ${totals.grand2.toFixed(2)}`, vx, y, {align:'right'});

  y+=22; doc.setDrawColor(150,150,150); doc.line(mar,y,mar+60,y); y+=5;
  doc.setFont('helvetica','normal'); doc.setFontSize(9); doc.setTextColor(148,163,184);
  doc.text('Authorized Signature', mar, y);
  doc.setFontSize(8.5); doc.text(`${compName} — Billing System`, pw/2, 285, {align:'center'});
  doc.save(`Invoice_${invNum||'draft'}_${invDate||''}.pdf`);
}

/* ════════════════════════════════════════
   UTILS
   ════════════════════════════════════════ */
function esc(str) {
  return String(str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Close modal on backdrop click
document.addEventListener('click', function(e) {
  if (e.target.id === 'history-modal') closeHistoryModal();
});
