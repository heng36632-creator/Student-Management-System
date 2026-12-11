/* ========== Teachers ========== */
(function () {
  if (!document.getElementById('teachersPage')) return;
  const session = initLayout('teachers');
  if (!session) return;

  const tbody = document.getElementById('teachersTableBody');
  const emptyEl = document.getElementById('teachersEmpty');
  const countEl = document.getElementById('teacherCount');
  const searchEl = document.getElementById('teacherSearch');
  const modal = document.getElementById('teacherModal');
  const form = document.getElementById('teacherForm');

  function openModal(teacher = null) {
    hideAlert('teacherFormAlert');
    form.reset();
    document.getElementById('teacherId').value = teacher ? teacher.id : '';
    document.getElementById('teacherModalTitle').textContent = teacher ? 'Edit Teacher' : 'Add Teacher';
    document.getElementById('teacherSaveBtn').textContent = teacher ? 'Update Teacher' : 'Save Teacher';
    if (teacher) {
      document.getElementById('teacherName').value = teacher.name || '';
      document.getElementById('teacherEmail').value = teacher.email || '';
      document.getElementById('teacherPhone').value = teacher.phone || '';
      document.getElementById('teacherSubject').value = teacher.subject || '';
      document.getElementById('teacherStatus').value = teacher.status || 'Active';
    }
    modal.classList.add('show');
  }
  function closeModal() { modal.classList.remove('show'); }

  document.getElementById('addTeacherBtn').addEventListener('click', () => openModal());
  document.getElementById('teacherModalClose').addEventListener('click', closeModal);
  document.getElementById('teacherModalCancel').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  function render() {
    const teachers = Storage.get('sms_teachers', []);
    const q = (searchEl.value || '').toLowerCase().trim();
    const filtered = teachers.filter(t => {
      return !q || t.name.toLowerCase().includes(q) || (t.subject || '').toLowerCase().includes(q) || (t.email || '').toLowerCase().includes(q);
    });

    countEl.textContent = teachers.length;
    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.style.display = 'block';
      return;
    }
    emptyEl.style.display = 'none';
    tbody.innerHTML = filtered.map(t => `
      <tr>
        <td>
          <div class="student-cell">
            <span class="avatar-sm">${escapeHtml(getInitials(t.name))}</span>
            <div>
              <div class="student-name">${escapeHtml(t.name)}</div>
              <div class="student-id">${escapeHtml(t.id)}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(t.subject || '-')}</td>
        <td>${escapeHtml(t.email || '-')}</td>
        <td>${escapeHtml(t.phone || '-')}</td>
        <td><span class="badge ${t.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${escapeHtml(t.status || 'Active')}</span></td>
        <td>
          <div class="actions">
            <button class="link-btn" data-edit="${escapeHtml(t.id)}" type="button">Edit</button>
            <button class="link-btn danger" data-delete="${escapeHtml(t.id)}" type="button">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit');
        const t = Storage.get('sms_teachers', []).find(x => x.id === id);
        if (t) openModal(t);
      });
    });
    tbody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete');
        const t = Storage.get('sms_teachers', []).find(x => x.id === id);
        confirmAction(`Delete teacher "${t ? t.name : id}"? Classes assigned to them will become unassigned.`, () => {
          let teachers = Storage.get('sms_teachers', []).filter(x => x.id !== id);
          Storage.set('sms_teachers', teachers);
          // Unassign from classes
          let classes = Storage.get('sms_classes', []);
          classes.forEach(c => { if (c.teacherId === id) c.teacherId = ''; });
          Storage.set('sms_classes', classes);
          showToast('Teacher deleted.', 'success');
          render();
        });
      });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert('teacherFormAlert');
    const id = document.getElementById('teacherId').value;
    const name = document.getElementById('teacherName').value.trim();
    const subject = document.getElementById('teacherSubject').value.trim();
    if (!name) { showAlert('teacherFormAlert', 'Full name is required.'); return; }
    if (!subject) { showAlert('teacherFormAlert', 'Subject is required.'); return; }

    const teachers = Storage.get('sms_teachers', []);
    const payload = {
      id: id || nextId('T', 'teacher'),
      name,
      email: document.getElementById('teacherEmail').value.trim(),
      phone: document.getElementById('teacherPhone').value.trim(),
      subject,
      status: document.getElementById('teacherStatus').value || 'Active'
    };

    if (id) {
      const idx = teachers.findIndex(t => t.id === id);
      if (idx === -1) { showAlert('teacherFormAlert', 'Teacher no longer exists.'); return; }
      teachers[idx] = payload;
      showToast('Teacher updated.', 'success');
    } else {
      teachers.push(payload);
      showToast('Teacher added.', 'success');
    }
    Storage.set('sms_teachers', teachers);
    closeModal();
    render();
  });

  searchEl.addEventListener('input', render);
  render();
})();
