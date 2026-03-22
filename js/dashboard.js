// ─── DASHBOARD JS (เชื่อม API จริง) ───

document.addEventListener('DOMContentLoaded', async () => {
  setTodayDate();
  await loadStats();
  await loadJobs();
  await loadParts();
  await loadChart();
  setupSearch();
  setupFilter();
  setupMenuToggle();
});

// ── Date ──
function setTodayDate() {
  const d = new Date();
  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent = d.toLocaleDateString('th-TH', opts);
}

// ── Stats ──
async function loadStats() {
  try {
    const s = await api.getStats();
    animateCount('stat-today',   s.todayJobs,      false);
    animateCount('stat-pending', s.pendingJobs,    false);
    animateCount('stat-revenue', s.monthlyRevenue,  true);
    animateCount('stat-lowpart', s.lowParts,       false);

    if (s.lowParts > 0) {
      const low = await api.getLowStock();
      const names = low.map(p => `<strong>${p.name}</strong>`).join(', ');
      document.getElementById('alertText').innerHTML =
        `พบอะไหล่ ${s.lowParts} รายการใกล้หมด — ${names}`;
      document.getElementById('alertBanner').style.display = 'flex';
    } else {
      document.getElementById('alertBanner').style.display = 'none';
    }
  } catch (err) {
    console.error('โหลด stats ไม่ได้:', err);
  }
}

function animateCount(statId, target, isCurrency) {
  const el = document.querySelector(`[data-stat="${statId}"]`);
  if (!el) return;
  let start = 0;
  const duration = 900, step = 16;
  const inc = target / (duration / step);
  const timer = setInterval(() => {
    start = Math.min(start + inc, target);
    el.textContent = isCurrency
      ? '฿' + Math.round(start).toLocaleString('th-TH')
      : Math.round(start);
    if (start >= target) clearInterval(timer);
  }, step);
}

// ── Jobs ──
let allJobs = [];

async function loadJobs() {
  try {
    allJobs = await api.getJobs();
    renderJobTable(allJobs);
    const pending = allJobs.filter(j => j.status !== 'done').length;
    const badge = document.getElementById('badge-jobs');
    if (badge) badge.textContent = pending;
  } catch (err) {
    console.error('โหลด jobs ไม่ได้:', err);
  }
}

const STATUS_LABEL = {
  waiting:  'รอดำเนินการ',
  progress: 'กำลังซ่อม',
  done:     'เสร็จแล้ว',
};

function renderJobTable(jobs) {
  const tbody = document.getElementById('jobTbody');
  if (!jobs.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);font-size:13px;">ไม่พบรายการงานซ่อม</td></tr>`;
    return;
  }
  tbody.innerHTML = jobs.map(j => `
    <tr data-status="${j.status}" data-id="${j._id}">
      <td class="job-id">#${j.jobId}</td>
      <td>
        <div class="customer-name">${j.customer?.name || '-'}</div>
        <div class="customer-phone">${j.customer?.phone || '-'}</div>
      </td>
      <td><span class="plate-tag">${j.plate}</span></td>
      <td><div class="job-detail" title="${j.detail}">${j.detail}</div></td>
      <td><span class="badge ${j.status}">${STATUS_LABEL[j.status]}</span></td>
      <td><span class="price-val">฿${j.price.toLocaleString('th-TH')}</span></td>
      <td><button class="action-btn" onclick="viewJob('${j._id}')">ดู</button></td>
    </tr>
  `).join('');
}

function viewJob(id) {
  const job = allJobs.find(j => j._id === id);
  if (!job) return;
  alert(`Job #${job.jobId}\nลูกค้า: ${job.customer?.name || '-'}\nทะเบียน: ${job.plate}\nงาน: ${job.detail}\nสถานะ: ${STATUS_LABEL[job.status]}\nค่าบริการ: ฿${job.price.toLocaleString('th-TH')}`);
}

// ── Filter ──
function setupFilter() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      const filtered = filter === 'all' ? allJobs : allJobs.filter(j => j.status === filter);
      renderJobTable(filtered);
    });
  });
}

// ── Search ──
function setupSearch() {
  document.getElementById('globalSearch').addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) { renderJobTable(allJobs); return; }
    const filtered = allJobs.filter(j =>
      j.customer?.name?.toLowerCase().includes(q) ||
      j.plate?.toLowerCase().includes(q) ||
      j.jobId?.toLowerCase().includes(q) ||
      j.detail?.toLowerCase().includes(q)
    );
    renderJobTable(filtered);
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-filter="all"]').classList.add('active');
  });
}

// ── Parts ──
async function loadParts() {
  try {
    const parts = await api.getParts();
    const container = document.getElementById('partsList');
    if (!parts.length) {
      container.innerHTML = `<div style="padding:16px;text-align:center;font-size:12px;color:var(--text-muted)">ยังไม่มีอะไหล่ในคลัง</div>`;
      return;
    }
    const maxQty = 20;
    container.innerHTML = parts.slice(0, 5).map(p => {
      const st = p.status;
      const pct = Math.min(Math.round((p.qty / maxQty) * 100), 100);
      const label = st === 'critical' ? 'ใกล้หมด!' : st === 'warning' ? 'พอใช้' : 'ปกติ';
      return `
      <div class="part-row">
        <div class="part-indicator ${st}"></div>
        <div class="part-info">
          <div class="part-name">${p.name}</div>
          <div class="part-qty">คงเหลือ: ${p.qty} ${p.unit}</div>
        </div>
        <div class="part-progress">
          <div class="part-bar-track">
            <div class="part-bar-fill ${st}" style="width:${pct}%"></div>
          </div>
        </div>
        <span class="part-status-tag ${st}">${label}</span>
      </div>`;
    }).join('');
  } catch (err) {
    console.error('โหลด parts ไม่ได้:', err);
  }
}

// ── Chart ──
async function loadChart() {
  try {
    const data = await api.getRevenueWeek();
    const max = Math.max(...data.map(r => r.amount), 1);
    const total = data.reduce((s, r) => s + r.amount, 0);
    document.getElementById('chartTotal').textContent = '฿' + total.toLocaleString('th-TH');

    const container = document.getElementById('chartArea');
    container.innerHTML = data.map(r => {
      const pct = Math.round((r.amount / max) * 100);
      const isTop = r.amount === max;
      return `
      <div class="bar-row">
        <span class="bar-day">${r.day}</span>
        <div class="bar-track">
          <div class="bar-fill ${isTop ? 'top' : ''}" style="width:0%" data-pct="${pct}"></div>
        </div>
        <span class="bar-amount">฿${(r.amount / 1000).toFixed(1)}k</span>
      </div>`;
    }).join('');

    setTimeout(() => {
      container.querySelectorAll('.bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.pct + '%';
      });
    }, 100);
  } catch (err) {
    console.error('โหลด chart ไม่ได้:', err);
  }
}

// ── Modal ──
function openNewJobModal() {
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('f-customer').focus();
}
function closeNewJobModal() {
  document.getElementById('modalOverlay').classList.remove('active');
  clearForm();
}
function closeModal(e) {
  if (e.target === document.getElementById('modalOverlay')) closeNewJobModal();
}
function clearForm() {
  ['f-customer','f-phone','f-plate','f-model','f-detail','f-price'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('f-status').value = 'waiting';
}

async function submitNewJob() {
  const customerName = document.getElementById('f-customer').value.trim();
  const plate        = document.getElementById('f-plate').value.trim();
  const detail       = document.getElementById('f-detail').value.trim();

  if (!customerName || !plate || !detail) {
    ['f-customer','f-plate','f-detail'].forEach(id => {
      const el = document.getElementById(id);
      if (!el.value.trim()) {
        el.style.borderColor = 'var(--red)';
        setTimeout(() => el.style.borderColor = '', 2000);
      }
    });
    return;
  }

  const btn = document.querySelector('.modal-footer .btn-primary');
  btn.textContent = 'กำลังบันทึก...';
  btn.disabled = true;

  try {
    await api.createJob({
      customerName,
      phone:  document.getElementById('f-phone').value.trim(),
      plate:  plate.toUpperCase(),
      model:  document.getElementById('f-model').value.trim(),
      detail,
      price:  parseInt(document.getElementById('f-price').value) || 0,
      status: document.getElementById('f-status').value,
    });
    closeNewJobModal();
    await loadJobs();
    await loadStats();
  } catch (err) {
    alert('เกิดข้อผิดพลาด: ' + err.message);
  } finally {
    btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2"><polyline points="2,7 5,10 11,3"/></svg> บันทึกงานซ่อม`;
    btn.disabled = false;
  }
}

// ── Sidebar Toggle ──
function setupMenuToggle() {
  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

// ── Keyboard ──
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeNewJobModal();
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
    e.preventDefault();
    openNewJobModal();
  }
});