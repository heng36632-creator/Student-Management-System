/* ========== Classes ========== */
(function () {
  if (!document.getElementById('classesPage')) return;
  const session = initLayout('classes');
  if (!session) return;

  const tbody = document.getElementById('classesTableBody');
  const emptyEl = document.getElementById('classesEmpty');
  const countEl = document.getElementById('classCount');
  const searchEl = document.getElementById('classSearch');
  const modal = document.getElementById('classModal');
  const form = document.getElementById('classForm');
  const teacherSelect = document.getElementById('classTeacher');

  function populateTeacherSelect() {
    const teachers = Storage.get('sms_teachers', []);
    const current = teacherSelect.value;
    teacherSelect.innerHTML = '<option value="">Unassigned</option>';
    teachers.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.name + (t.subject ? ` (${t.subject})` : '');
      teacherSelect.appendChild(opt);
    });
    if (current) teacherSelect.value = current;
  }

  function openModal(cls = null) {
    hideAlert('classFormAlert');
    form.reset();
    populateTeacherSelect();
    document.getElementById('classId').value = cls ? cls.id : '';
    document.getElementById('classModalTitle').textContent = cls ? 'Edit Class' : 'Add Class';
    document.getElementById('classSaveBtn').textContent = cls ? 'Update Class' : 'Save Class';
    if (cls) {
      document.getElementById('className').value = cls.name || '';
      document.getElementById('classGrade').value = cls.grade || '';
      document.getElementById('classRoom').value = cls.room || '';
      teacherSelect.value = cls.teacherId || '';
    }
    modal.classList.add('show');
  }
  function closeModal() { modal.classList.remove('show'); }

  document.getElementById('addClassBtn').addEventListener('click', () => openModal());
  document.getElementById('classModalClose').addEventListener('click', closeModal);
  document.getElementById('classModalCancel').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  function render() {
    const classes = Storage.get('sms_classes', []);
    const students = Storage.get('sms_students', []);
    const q = (searchEl.value || '').toLowerCase().trim();
    const filtered = classes.filter(c => !q || c.name.toLowerCase().includes(q) || (c.grade || '').toLowerCase().includes(q));

    countEl.textContent = classes.length;
    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.style.display = 'block';
      return;
    }
    emptyEl.style.display = 'none';
    tbody.innerHTML = filtered.map(c => {
      const count = students.filter(s => s.classId === c.id).length;
      return `
        <tr>
          <td>
            <div class="student-name">${escapeHtml(c.name)}</div>
            <div class="student-id">${escapeHtml(c.id)}</div>
          </td>
          <td>${escapeHtml(c.grade || '-')}</td>
          <td>${escapeHtml(getTeacherName(c.teacherId))}</td>
          <td>${escapeHtml(c.room || '-')}</td>
          <td><span class="badge badge-info">${count} student${count === 1 ? '' : 's'}</span></td>
          <td>
            <div class="actions">
              <button class="link-btn" data-edit="${escapeHtml(c.id)}" type="button">Edit</button>
              <button class="link-btn danger" data-delete="${escapeHtml(c.id)}" type="button">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit');
        const c = Storage.get('sms_classes', []).find(x => x.id === id);
        if (c) openModal(c);
      });
    });
    tbody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete');
        const c = Storage.get('sms_classes', []).find(x => x.id === id);
        const studentCount = Storage.get('sms_students', []).filter(s => s.classId === id).length;
        const msg = studentCount > 0
          ? `Delete class "${c ? c.name : id}"? ${studentCount} student(s) in this class will become unassigned.`
          : `Delete class "${c ? c.name : id}"?`;
        confirmAction(msg, () => {
          let classes = Storage.get('sms_classes', []).filter(x => x.id !== id);
          Storage.set('sms_classes', classes);
          // Unassign students
          let students = Storage.get('sms_students', []);
          students.forEach(s => { if (s.classId === id) s.classId = ''; });
          Storage.set('sms_students', students);
          showToast('Class deleted.', 'success');
          render();
        });
      });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert('classFormAlert');
    const id = document.getElementById('classId').value;
    const name = document.getElementById('className').value.trim();
    if (!name) { showAlert('classFormAlert', 'Class name is required.'); return; }

    const classes = Storage.get('sms_classes', []);
    const payload = {
      id: id || nextId('C', 'class'),
      name,
      grade: document.getElementById('classGrade').value.trim(),
      room: document.getElementById('classRoom').value.trim(),
      teacherId: teacherSelect.value
    };

    if (id) {
      const idx = classes.findIndex(c => c.id === id);
      if (idx === -1) { showAlert('classFormAlert', 'Class no longer exists.'); return; }
      classes[idx] = payload;
      showToast('Class updated.', 'success');
    } else {
      classes.push(payload);
      showToast('Class added.', 'success');
    }
    Storage.set('sms_classes', classes);
    closeModal();
    render();
  });

  searchEl.addEventListener('input', render);
  render();
})();
