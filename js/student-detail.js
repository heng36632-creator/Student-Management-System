/* ========== Student Detail ========== */
(function () {
  if (!document.getElementById('studentDetailPage')) return;
  const session = initLayout('students');
  if (!session) return;

  const id = getQueryParam('id');
  const students = Storage.get('sms_students', []);
  const student = students.find(s => s.id === id);

  if (!student) {
    showAlert('studentDetailAlert', 'Student not found. It may have been deleted.', 'error');
    document.getElementById('studentDetailAlert').classList.add('show');
    return;
  }

  document.getElementById('studentDetailContent').style.display = '';
  document.getElementById('detailBreadcrumb').textContent = student.name;
  document.getElementById('detailAvatar').textContent = getInitials(student.name);
  document.getElementById('detailName').textContent = student.name;
  document.getElementById('detailId').textContent = student.id;
  document.getElementById('detailClass').textContent = getClassName(student.classId);
  document.getElementById('detailEnroll').textContent = formatDate(student.enrollDate);
  document.getElementById('detailGender').textContent = student.gender || '-';
  document.getElementById('detailStatusBadge').innerHTML = `<span class="badge ${student.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${escapeHtml(student.status || 'Active')}</span>`;
  document.getElementById('detailEditBtn').href = `add-student.html?id=${encodeURIComponent(student.id)}`;

  document.getElementById('infoName').textContent = student.name || '-';
  document.getElementById('infoDob').textContent = formatDate(student.dob);
  document.getElementById('infoEmail').textContent = student.email || '-';
  document.getElementById('infoPhone').textContent = student.phone || '-';
  document.getElementById('infoAddress').textContent = student.address || '-';

  // Exam results for this student
  const exams = Storage.get('sms_exams', []);
  const rows = [];
  exams.forEach(exam => {
    (exam.records || []).forEach(r => {
      if (r.studentId === student.id) {
        const percent = r.maxScore ? Math.round((Number(r.score) / Number(r.maxScore)) * 100) : 0;
        const grade = percent >= 90 ? 'A' : percent >= 80 ? 'B' : percent >= 70 ? 'C' : percent >= 60 ? 'D' : 'F';
        rows.push({ exam, score: r.score, maxScore: r.maxScore, percent, grade });
      }
    });
  });

  const tbody = document.getElementById('detailExamBody');
  const empty = document.getElementById('detailExamEmpty');
  if (rows.length === 0) {
    empty.style.display = 'block';
  } else {
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${escapeHtml(r.exam.name)}</td>
        <td>${escapeHtml(r.exam.subject || '-')}</td>
        <td>${formatDate(r.exam.date)}</td>
        <td>${r.score} / ${r.maxScore} <span class="muted">(${r.percent}%)</span></td>
        <td><span class="badge ${r.percent >= 75 ? 'badge-success' : 'badge-danger'}">${r.grade}</span></td>
      </tr>
    `).join('');
  }
})();
