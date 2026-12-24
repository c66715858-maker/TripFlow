const { SUPABASE_URL, SUPABASE_ANON_KEY, HERO_PHOTO } = window.APP_CONFIG;
const hasConfig =
  !SUPABASE_URL.includes('https://ypurvuwmhvjvbghrqmzw.supabase.co') &&
  !SUPABASE_ANON_KEY.includes('sb_publishable_t8_KHSz7VNyvquek5sgYFQ_-OYkQZTE');
const sb = hasConfig ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const state = {
  trips: [
    {
      id: '11111111-1111-1111-1111-111111111111',
      title: 'แอ่วเชียงใหม่',
      province: 'เชียงใหม่',
      start_date: '2027-01-04',
      end_date: '2027-01-06',
      travelers: 2,
      budget: 8500,
      status: 'confirmed'
    }
  ],
  items: [
    { id: 'a1', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'activity', category: 'เดินทาง', title: 'สนามบินเชียงใหม่', subtitle: 'รับรถเช่าแล้วแวะหาอาหารเช้า', scheduled_at: '4 ม.ค. · 09:30 น.', is_done: true },
    { id: 'a2', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'activity', category: 'ท่องเที่ยว', title: 'อุทยานแห่งชาติดอยอินทนนท์', subtitle: 'ชมสวนดอกไม้และพระมหาธาตุเจดีย์', scheduled_at: '5 ม.ค. · 07:00 น.', is_done: false },
    { id: 'c1', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'checklist', category: 'เสื้อผ้า', title: 'เสื้อกันหนาว', is_done: true },
    { id: 'c2', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'checklist', category: 'เสื้อผ้า', title: 'รองเท้าเดินเที่ยว', is_done: false },
    { id: 'c3', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'checklist', category: 'ของใช้ส่วนตัว', title: 'แปรงสีฟันและยาสีฟัน', is_done: true },
    { id: 'c4', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'checklist', category: 'ของใช้ส่วนตัว', title: 'ครีมกันแดด', is_done: false },
    { id: 'c5', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'checklist', category: 'อุปกรณ์อิเล็กทรอนิกส์', title: 'สายชาร์จโทรศัพท์', is_done: false },
    { id: 'c6', trip_id: '11111111-1111-1111-1111-111111111111', kind: 'checklist', category: 'ยาและของจำเป็น', title: 'ยาประจำตัว', is_done: false }
  ],
  expenses: [
    { id: 'e1', trip_id: '11111111-1111-1111-1111-111111111111', title: 'ตั๋วเครื่องบิน', category: 'ค่าเดินทาง', amount: 2300 },
    { id: 'e2', trip_id: '11111111-1111-1111-1111-111111111111', title: 'ที่พัก 2 คืน', category: 'ค่าที่พัก', amount: 1800 }
  ],
  activeTripId: '11111111-1111-1111-1111-111111111111'
};

let modalCtx = null;

function enterApp() {
  document.getElementById('screen-auth').classList.add('hidden');
  document.getElementById('screen-app').classList.remove('hidden');
  document.getElementById('bottom-nav').classList.remove('hidden');
  document.getElementById('top-mode-btn').textContent = sb ? 'Supabase' : 'โหมดทดลอง';
  loadFromSupabase();
}

function switchTab(tab) {
  document.querySelectorAll('.tab-view').forEach((el) => el.classList.add('hidden'));
  document.getElementById(`tab-${tab}`).classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach((el) => el.classList.toggle('active', el.dataset.tab === tab));
  renderAll();
}

function selectTrip(id) {
  state.activeTripId = id;
  renderAll();
}

async function loadFromSupabase() {
  if (!sb) return renderAll();
  const [tRes, iRes, eRes] = await Promise.all([
    sb.from('trips').select('*').order('created_at'),
    sb.from('trip_items').select('*').order('created_at'),
    sb.from('expenses').select('*').order('created_at')
  ]);
  if (!tRes.error && tRes.data?.length) {
    state.trips = tRes.data;
    if (!state.trips.some((t) => t.id === state.activeTripId)) state.activeTripId = state.trips[0].id;
  }
  if (!iRes.error) state.items = iRes.data || [];
  if (!eRes.error) state.expenses = eRes.data || [];
  renderAll();
}

function renderAll() {
  const trip = state.trips.find((t) => t.id === state.activeTripId) || state.trips[0];
  const items = state.items.filter((i) => i.trip_id === trip?.id);
  const acts = items.filter((i) => i.kind === 'activity');
  const checks = items.filter((i) => i.kind === 'checklist');
  const exps = state.expenses.filter((e) => e.trip_id === trip?.id);
  const doneCount = checks.filter((c) => c.is_done).length;
  const pct = checks.length ? Math.round((doneCount / checks.length) * 100) : 0;

  document.querySelectorAll('.trip-select').forEach((sel) => {
    sel.innerHTML = state.trips
      .map((t) => `<option value="${t.id}" ${t.id === trip?.id ? 'selected' : ''}>${t.title}</option>`)
      .join('');
  });

  document.getElementById('trip-count-pill').textContent = `${state.trips.length} ทริป`;
  document.getElementById('home-trips').innerHTML = state.trips
    .map(
      (t) => `
      <div class="card home-trip-card" data-trip-id="${t.id}" style="padding:0; overflow:hidden; cursor:pointer;">
        <div style="position:relative;">
          <img src="${HERO_PHOTO}" style="width:100%; height:170px; object-fit:cover; display:block;" />
          <span class="loc-chip">📍 ${t.province}</span>
        </div>
        <div style="padding:14px;">
          <div class="row"><strong>${t.title}</strong><span class="blue">›</span></div>
          <div class="muted" style="margin:4px 0 10px;">📅 ${t.start_date} – ${t.end_date}</div>
          <div class="row" style="border-top:1px solid #eef2f7; padding-top:10px; font-size:13px;">
            <span>${t.travelers} คน</span>
            <span>${acts.length} กิจกรรม</span>
            <span class="blue">พร้อม ${pct}%</span>
          </div>
        </div>
      </div>`
    )
    .join('');

  document.getElementById('activity-count').textContent = `${acts.length} กิจกรรม`;
  document.getElementById('activity-list').innerHTML = acts.length
    ? acts
        .map(
          (a) => `
        <div class="timeline-item">
          <div class="row">
            <span class="blue" style="font-size:12px;">🕒 ${a.scheduled_at || 'ยังไม่ระบุเวลา'}</span>
            <div>
              <button class="icon-btn" type="button" data-modal="activity" data-id="${a.id}">✎</button>
              <button class="icon-btn del" type="button" data-del-table="trip_items" data-id="${a.id}">🗑</button>
            </div>
          </div>
          <div style="font-weight:700;">${a.title}</div>
          <div class="muted">${a.subtitle || ''}</div>
        </div>`
        )
        .join('')
    : '<div class="muted">ยังไม่มีกิจกรรม</div>';

  document.getElementById('pack-sub').textContent = `เตรียมแล้ว ${doneCount} / ${checks.length} รายการ`;
  document.getElementById('pack-pct').textContent = `${pct}%`;
  document.getElementById('pack-bar').style.width = `${pct}%`;

  const cats = [...new Set(checks.map((c) => c.category || 'ทั่วไป'))];
  document.getElementById('checklist-groups').innerHTML =
    cats
      .map((cat) => {
        const list = checks.filter((c) => (c.category || 'ทั่วไป') === cat);
        const cDone = list.filter((x) => x.is_done).length;
        return `
          <div class="card">
            <div class="row" style="margin-bottom:6px;"><strong>${cat}</strong><span class="muted">${cDone}/${list.length}</span></div>
            ${list
              .map(
                (c) => `
              <div class="check-row">
                <label style="display:flex; align-items:center; gap:10px; margin:0; flex:1; cursor:pointer;">
                  <input type="checkbox" class="check-toggle" data-id="${c.id}" ${c.is_done ? 'checked' : ''} />
                  <span class="${c.is_done ? 'done-text' : ''}">${c.title}</span>
                </label>
                <button class="icon-btn del" type="button" data-del-table="trip_items" data-id="${c.id}">🗑</button>
              </div>`
              )
              .join('')}
          </div>`;
      })
      .join('') || '<div class="card muted">ยังไม่มีรายการสิ่งของ</div>';

  const spent = exps.reduce((s, e) => s + Number(e.amount || 0), 0);
  const remain = Number(trip?.budget || 0) - spent;
  document.getElementById('budget-remain').textContent = `฿${remain.toLocaleString()}`;
  document.getElementById('budget-total').textContent = `฿${Number(trip?.budget || 0).toLocaleString()}`;
  document.getElementById('budget-spent').textContent = `฿${spent.toLocaleString()}`;
  document.getElementById('expense-list').innerHTML =
    exps
      .map(
        (e) => `
      <div class="card row">
        <div>
          <strong>${e.title}</strong>
          <div class="muted">${e.category}</div>
          <div class="blue">฿${Number(e.amount).toLocaleString()}</div>
        </div>
        <div>
          <button class="icon-btn" type="button" data-modal="expense" data-id="${e.id}">✎</button>
          <button class="icon-btn del" type="button" data-del-table="expenses" data-id="${e.id}">🗑</button>
        </div>
      </div>`
      )
      .join('') || '<div class="card muted">ยังไม่มีค่าใช้จ่าย</div>';

  document.getElementById('summary-card').innerHTML = trip
    ? `
      <div class="card" style="padding:0; overflow:hidden;">
        <img src="${HERO_PHOTO}" style="width:100%; height:180px; object-fit:cover; display:block;" />
        <div style="padding:16px;">
          <h3 style="font-size:20px;">${trip.title}</h3>
          <div class="muted">📍 ${trip.province}</div>
          <div class="muted">📅 ${trip.start_date} – ${trip.end_date}</div>
          <div class="muted">👤 ${trip.travelers} คน</div>
        </div>
      </div>
      <div class="card">
        <div class="row"><strong>ความพร้อมของกระเป๋า</strong><span class="blue" style="font-size:22px;">${pct}%</span></div>
        <div class="muted">เตรียมแล้ว ${doneCount} / ${checks.length} รายการ</div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
      </div>
      <div class="card">
        <h3>ตารางกิจกรรม</h3>
        ${acts.map((a) => `<div style="padding:8px 0; border-top:1px solid #eef2f7;"><div class="blue" style="font-size:12px;">${a.scheduled_at}</div><strong>${a.title}</strong><div class="muted">${a.subtitle || ''}</div></div>`).join('') || '<div class="muted">ไม่มีกิจกรรม</div>'}
      </div>`
    : '';
}

function openModal(type, id = null) {
  modalCtx = { type, id };
  const form = document.getElementById('modal-form');
  const title = document.getElementById('modal-title');
  const trip = state.trips.find((t) => t.id === state.activeTripId);

  if (type === 'trip') {
    title.textContent = 'สร้างทริปใหม่';
    form.innerHTML = `
      <label>ชื่อทริป<input name="title" required placeholder="เช่น เที่ยวภูทับเบิก" /></label>
      <label>จังหวัด<input name="province" required value="เชียงใหม่" /></label>
      <label>วันเริ่ม<input name="start_date" type="date" required value="2027-02-10" /></label>
      <label>วันสิ้นสุด<input name="end_date" type="date" required value="2027-02-12" /></label>
      <label>จำนวนคน<input name="travelers" type="number" min="1" value="2" required /></label>
      <label>งบประมาณ (บาท)<input name="budget" type="number" min="0" value="8500" required /></label>
      <button class="btn-primary" type="submit">บันทึก</button>`;
  } else if (type === 'activity') {
    const cur = state.items.find((x) => x.id === id) || {};
    title.textContent = id ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรม';
    form.innerHTML = `
      <label>ชื่อกิจกรรม<input name="title" required value="${cur.title || ''}" /></label>
      <label>วัน-เวลา<input name="scheduled_at" value="${cur.scheduled_at || '5 ม.ค. · 10:00 น.'}" /></label>
      <label>รายละเอียด<input name="subtitle" value="${cur.subtitle || ''}" /></label>
      <button class="btn-primary" type="submit">บันทึก</button>`;
  } else if (type === 'checklist') {
    title.textContent = 'เพิ่มสิ่งของในกระเป๋า';
    form.innerHTML = `
      <label>หมวดหมู่
        <select name="category">
          <option>เสื้อผ้า</option><option>ของใช้ส่วนตัว</option>
          <option>อุปกรณ์อิเล็กทรอนิกส์</option><option>ยาและของจำเป็น</option>
        </select>
      </label>
      <label>ชื่อสิ่งของ<input name="title" required placeholder="เช่น พาวเวอร์แบงก์" /></label>
      <button class="btn-primary" type="submit">บันทึก</button>`;
  } else if (type === 'budget') {
    title.textContent = 'กำหนดงบประมาณ';
    form.innerHTML = `
      <label>งบทั้งหมด (บาท)<input name="budget" type="number" min="0" value="${trip?.budget || 8500}" required /></label>
      <button class="btn-primary" type="submit">อัปเดตงบ</button>`;
  } else if (type === 'expense') {
    const cur = state.expenses.find((x) => x.id === id) || {};
    title.textContent = id ? 'แก้ไขค่าใช้จ่าย' : 'เพิ่มค่าใช้จ่าย';
    form.innerHTML = `
      <label>รายการ<input name="title" required value="${cur.title || ''}" /></label>
      <label>หมวดหมู่<input name="category" required value="${cur.category || 'ค่าเดินทาง'}" /></label>
      <label>จำนวนเงิน (บาท)<input name="amount" type="number" min="0" required value="${cur.amount || 500}" /></label>
      <button class="btn-primary" type="submit">บันทึก</button>`;
  }
  document.getElementById('modal').classList.add('open');
}

function formatThaiRange(startStr, endStr) {
  const opts = { day: 'numeric', month: 'short', year: 'numeric', calendar: 'buddhist' };
  const s = new Date(startStr).toLocaleDateString('th-TH', opts);
  const e = new Date(endStr).toLocaleDateString('th-TH', opts);
  return `${s} – ${e}`;
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
}

document.getElementById('auth-form').addEventListener('submit', (e) => {
  e.preventDefault();
  enterApp();
});
document.getElementById('top-mode-btn').addEventListener('click', enterApp);
document.getElementById('signup-link').addEventListener('click', (e) => {
  e.preventDefault();
  enterApp();
});

document.addEventListener('click', async (e) => {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) return switchTab(tabBtn.dataset.tab);

  const modalBtn = e.target.closest('[data-modal]');
  if (modalBtn) return openModal(modalBtn.dataset.modal, modalBtn.dataset.id || null);

  const delBtn = e.target.closest('[data-del-table]');
  if (delBtn) {
    const { delTable, id } = delBtn.dataset;
    if (sb) await sb.from(delTable).delete().eq('id', id);
    if (delTable === 'trip_items') state.items = state.items.filter((x) => x.id !== id);
    if (delTable === 'expenses') state.expenses = state.expenses.filter((x) => x.id !== id);
    return renderAll();
  }

  const tripCard = e.target.closest('.home-trip-card');
  if (tripCard) {
    selectTrip(tripCard.dataset.tripId);
    switchTab('summary');
  }

  if (e.target.id === 'modal') closeModal();
});

document.addEventListener('change', async (e) => {
  if (e.target.classList.contains('trip-select')) {
    selectTrip(e.target.value);
  }
  if (e.target.classList.contains('check-toggle')) {
    const id = e.target.dataset.id;
    const is_done = e.target.checked;
    if (sb) await sb.from('trip_items').update({ is_done }).eq('id', id);
    const row = state.items.find((x) => x.id === id);
    if (row) row.is_done = is_done;
    renderAll();
  }
});

document.getElementById('modal-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const { type, id } = modalCtx;

  if (type === 'trip') {
    const payload = { ...data, travelers: Number(data.travelers), budget: Number(data.budget), status: 'planned' };
    if (sb) {
      const { data: ins } = await sb.from('trips').insert(payload).select().single();
      if (ins) {
        state.trips.push(ins);
        state.activeTripId = ins.id;
      }
    } else {
      const row = { id: `t${Date.now()}`, ...payload };
      state.trips.push(row);
      state.activeTripId = row.id;
    }
  } else if (type === 'activity') {
    const payload = { trip_id: state.activeTripId, kind: 'activity', category: 'กิจกรรม', title: data.title, scheduled_at: data.scheduled_at, subtitle: data.subtitle };
    if (sb) {
      if (id) await sb.from('trip_items').update(payload).eq('id', id);
      else await sb.from('trip_items').insert(payload);
      await loadFromSupabase();
    } else if (id) {
      Object.assign(state.items.find((x) => x.id === id), payload);
    } else {
      state.items.push({ id: `a${Date.now()}`, ...payload, is_done: false });
    }
  } else if (type === 'checklist') {
    const payload = { trip_id: state.activeTripId, kind: 'checklist', category: data.category, title: data.title, is_done: false };
    if (sb) {
      await sb.from('trip_items').insert(payload);
      await loadFromSupabase();
    } else {
      state.items.push({ id: `c${Date.now()}`, ...payload });
    }
  } else if (type === 'budget') {
    const budget = Number(data.budget);
    if (sb) await sb.from('trips').update({ budget }).eq('id', state.activeTripId);
    const t = state.trips.find((x) => x.id === state.activeTripId);
    if (t) t.budget = budget;
  } else if (type === 'expense') {
    const payload = { trip_id: state.activeTripId, title: data.title, category: data.category, amount: Number(data.amount) };
    if (sb) {
      if (id) await sb.from('expenses').update(payload).eq('id', id);
      else await sb.from('expenses').insert(payload);
      await loadFromSupabase();
    } else if (id) {
      Object.assign(state.expenses.find((x) => x.id === id), payload);
    } else {
      state.expenses.push({ id: `e${Date.now()}`, ...payload });
    }
  }
  closeModal();
  renderAll();
});