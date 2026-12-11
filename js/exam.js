/* ========== Exams ========== */
(function () {
  if (!document.getElementById('examsPage')) return;
  const session = initLayout('exams');
  if (!session) return;

  const tbody = document.getElementById('examsTableBody');
  const emptyEl = document.getElementById('examsEmpty');
  const countEl = document.getElementById('examCount');
  const classFilter = document.getElementById('examClassFilter');
  const modal = document.getElementById('examModal');
  const form = document.getElementById('examForm');
  const examClassSelect = document.getElementById('examClass');

  const scoresCard = document.getElementById('examScoresCard');
  const scoresTitle = document.getElementById('examScoresTitle');
  const scoresSubtitle = document.getElementById('examScoresSubtitle');
  const scoresBody = document.getElementById('examScoresBody');
  const scoresEmpty = document.getElementById('examScoresEmpty');
  const scoresActions = document.getElementById('examScoresActions');
  let activeExamId = null;

  populateClassSelect(classFilter, true, 'All Classes');
  populateClassSelect(examClassSelect, false);
  const ph = document.createElement('option');
  ph.value = ''; ph.textContent = 'Select a class';
  examClassSelect.insertBefore(ph, examClassSelect.firstChild);
  examClassSelect.value = '';

  function openModal(exam = null) {
    hideAlert('examFormAlert');
    form.reset();
    populateClassSelect(examClassSelect, false);
    const ph2 = document.createElement('option');
    ph2.value = ''; ph2.textContent = 'Select a class';
    examClassSelect.insertBefore(ph2, examClassSelect.firstChild);
    examClassSelect.value = '';

    document.getElementById('examId').value = exam ? exam.id : '';
    document.getElementById('examModalTitle').textContent = exam ? 'Edit Exam' : 'Add Exam';
    document.getElementById('examSaveBtn').textContent = exam ? 'Update Exam' : 'Save Exam';
    if (exam) {
      document.getElementById('examName').value = exam.name || '';
      document.getElementById('examSubject').value = exam.subject || '';
      document.getElementById('examDate').value = exam.date || '';
      examClassSelect.value = exam.classId || '';
    } else {
      setTodayValue(document.getElementById('examDate'));
    }
    modal.classList.add('show');
  }
  function closeModal() { modal.classList.remove('show'); }

  document.getElementById('addExamBtn').addEventListener('click', () => openModal());
  document.getElementById('examModalClose').addEventListener('click', closeModal);
  document.getElementById('examModalCancel').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  function render() {
    const exams = Storage.get('sms_exams', []);
    const filterClass = classFilter.value;
    const filtered = exams.filter(ex => !filterClass || ex.classId === filterClass);
    countEl.textContent = exams.length;

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.style.display = 'block';
      return;
    }
    emptyEl.style.display = 'none';
    const sorted = [...filtered].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    tbody.innerHTML = sorted.map(ex => `
      <tr>
        <td>
          <div class="student-name">${escapeHtml(ex.name)}</div>
          <div class="student-id">${escapeHtml(ex.id)}</div>
        </td>
        <td>${escapeHtml(ex.subject || '-')}</td>
        <td>${escapeHtml(getClassName(ex.classId))}</td>
        <td>${formatDate(ex.date)}</td>
        <td><span class="badge badge-info">${(ex.records || []).length} recorded</span></td>
        <td>
          <div class="actions">
            <button class="link-btn" data-scores="${escapeHtml(ex.id)}" type="button">Scores</button>
            <button class="link-btn" data-edit="${escapeHtml(ex.id)}" type="button">Edit</button>
            <button class="link-btn danger" data-delete="${escapeHtml(ex.id)}" type="button">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ex = Storage.get('sms_exams', []).find(x => x.id === btn.getAttribute('data-edit'));
        if (ex) openModal(ex);
      });
    });
    tbody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete');
        const ex = Storage.get('sms_exams', []).find(x => x.id === id);
        confirmAction(`Delete exam "${ex ? ex.name : id}"? All recorded scores will be removed.`, () => {
          let exams = Storage.get('sms_exams', []).filter(x => x.id !== id);
          Storage.set('sms_exams', exams);
          if (activeExamId === id) { scoresCard.style.display = 'none'; activeExamId = null; }
          showToast('Exam deleted.', 'success');
          render();
        });
      });
    });
    tbody.querySelectorAll('[data-scores]').forEach(btn => {
      btn.addEventListener('click', () => openScores(btn.getAttribute('data-scores')));
    });
  }

  function openScores(examId) {
    const exams = Storage.get('sms_exams', []);
    const exam = exams.find(e => e.id === examId);
    if (!exam) return;
    activeExamId = examId;
    hideAlert('examScoresAlert');
    scoresTitle.textContent = `Scores: ${exam.name}`;
    scoresSubtitle.textContent = `${getClassName(exam.classId)} · ${formatDate(exam.date)} · ${exam.subject || 'No subject'}`;
    scoresCard.style.display = 'block';

    const students = Storage.get('sms_students', []).filter(s => s.classId === exam.classId);
    if (students.length === 0) {
      scoresBody.innerHTML = '';
      scoresEmpty.style.display = 'block';
      scoresActions.style.display = 'none';
      return;
    }
    scoresEmpty.style.display = 'none';
    scoresActions.style.display = 'flex';

    const recordMap = {};
    (exam.records || []).forEach(r => { recordMap[r.studentId] = r; });

    scoresBody.innerHTML = students.map(s => {
      const rec = recordMap[s.id] || { score: '', maxScore: 100 };
      const score = rec.score === 0 ? 0 : (rec.score ?? '');
      const max = rec.maxScore || 100;
      const percent = (score !== '' && max) ? Math.round((Number(score) / Number(max)) * 100) : null;
      return `
        <tr data-score-student="${escapeHtml(s.id)}">
          <td>
            <div class="student-cell">
              <span class="avatar-sm">${escapeHtml(getInitials(s.name))}</span>
              <div><div class="student-name">${escapeHtml(s.name)}</div></div>
            </div>
          </td>
          <td>${escapeHtml(s.id)}</td>
          <td><input type="number" min="0" step="1" class="score-input" data-field="score" value="${score === '' ? '' : escapeHtml(String(score))}" style="width:100px; padding:8px 10px; border:1px solid var(--border); border-radius:8px;" placeholder="0" /></td>
          <td><input type="number" min="1" step="1" class="score-input" data-field="max" value="${escapeHtml(String(max))}" style="width:100px; padding:8px 10px; border:1px solid var(--border); border-radius:8px;" /></td>
          <td class="score-percent">${percent === null ? '-' : percent + '%'}</td>
        </tr>
      `;
    }).join('');

    // live percent update
    scoresBody.querySelectorAll('tr[data-score-student]').forEach(row => {
      const inputs = row.querySelectorAll('.score-input');
      inputs.forEach(inp => inp.addEventListener('input', () => {
        const scoreVal = row.querySelector('[data-field="score"]').value;
        const maxVal = row.querySelector('[data-field="max"]').value;
        const cell = row.querySelector('.score-percent');
        if (scoreVal === '' || !maxVal || Number(maxVal) <= 0) { cell.textContent = '-'; return; }
        cell.textContent = Math.round((Number(scoreVal) / Number(maxVal)) * 100) + '%';
      }));
    });

    scoresCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.getElementById('closeScoresBtn').addEventListener('click', () => {
    scoresCard.style.display = 'none';
    activeExamId = null;
  });

  document.getElementById('saveScoresBtn').addEventListener('click', () => {
    if (!activeExamId) return;
    hideAlert('examScoresAlert');
    const exams = Storage.get('sms_exams', []);
    const idx = exams.findIndex(e => e.id === activeExamId);
    if (idx === -1) { showAlert('examScoresAlert', 'Exam not found.'); return; }

    const records = [];
    let hasError = false;
    scoresBody.querySelectorAll('tr[data-score-student]').forEach(row => {
      const studentId = row.getAttribute('data-score-student');
      const scoreVal = row.querySelector('[data-field="score"]').value;
      const maxVal = row.querySelector('[data-field="max"]').value;
      if (scoreVal === '') return; // skip unfilled
      const score = Number(scoreVal);
      const max = Number(maxVal);
      if (Number.isNaN(score) || Number.isNaN(max) || max <= 0 || score < 0 || score > max) {
        hasError = true;
        row.querySelector('[data-field="score"]').style.borderColor = '#dc3545';
      } else {
        row.querySelector('[data-field="score"]').style.borderColor = '';
        records.push({ studentId, score, maxScore: max });
      }
    });

    if (hasError) { showAlert('examScoresAlert', 'Some scores are invalid. Make sure score is between 0 and the max score.'); return; }

    exams[idx].records = records;
    Storage.set('sms_exams', exams);
    showToast('Scores saved.', 'success');
    render();
    // refresh the scores view
    openScores(activeExamId);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert('examFormAlert');
    const id = document.getElementById('examId').value;
    const name = document.getElementById('examName').value.trim();
    const classId = examClassSelect.value;
    if (!name) { showAlert('examFormAlert', 'Exam name is required.'); return; }
    if (!classId) { showAlert('examFormAlert', 'Please select a class.'); return; }

    const exams = Storage.get('sms_exams', []);
    if (id) {
      const idx = exams.findIndex(x => x.id === id);
      if (idx === -1) { showAlert('examFormAlert', 'Exam no longer exists.'); return; }
      // If class changed, clear records (they belong to old class)
      const oldClass = exams[idx].classId;
      exams[idx] = {
        ...exams[idx],
        name,
        subject: document.getElementById('examSubject').value.trim(),
        date: document.getElementById('examDate').value,
        classId,
        records: oldClass === classId ? (exams[idx].records || []) : []
      };
      if (oldClass !== classId) showToast('Class changed — previous scores were cleared.', 'info');
      else showToast('Exam updated.', 'success');
    } else {
      exams.push({
        id: nextId('E', 'exam'),
        name,
        subject: document.getElementById('examSubject').value.trim(),
        date: document.getElementById('examDate').value || new Date().toISOString().slice(0, 10),
        classId,
        records: []
      });
      showToast('Exam added.', 'success');
    }
    Storage.set('sms_exams', exams);
    closeModal();
    render();
  });

  classFilter.addEventListener('change', render);
  render();
})();
