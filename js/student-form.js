/* ========== Student Add/Edit Form ========== */
(function () {
  if (!document.getElementById('studentFormPage')) return;
  const session = initLayout('students');
  if (!session) return;

  const form = document.getElementById('studentForm');
  const idField = document.getElementById('studentId');
  const nameField = document.getElementById('studentName');
  const emailField = document.getElementById('studentEmail');
  const phoneField = document.getElementById('studentPhone');
  const genderField = document.getElementById('studentGender');
  const dobField = document.getElementById('studentDob');
  const classField = document.getElementById('studentClass');
  const enrollField = document.getElementById('studentEnrollDate');
  const statusField = document.getElementById('studentStatus');
  const addressField = document.getElementById('studentAddress');

  populateClassSelect(classField, false);
  // add a placeholder option at top
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Select a class';
  classField.insertBefore(placeholder, classField.firstChild);
  classField.value = '';

  const editId = getQueryParam('id');
  if (editId) {
    const students = Storage.get('sms_students', []);
    const student = students.find(s => s.id === editId);
    if (!student) {
      showAlert('studentFormAlert', 'Student not found.');
    } else {
      document.getElementById('studentFormTitle').textContent = 'Edit Student';
      document.getElementById('studentFormBreadcrumb').textContent = 'Edit';
      document.getElementById('studentFormHeading').textContent = 'Edit Student Information';
      document.getElementById('studentSaveBtn').textContent = 'Update Student';
      idField.value = student.id;
      nameField.value = student.name || '';
      emailField.value = student.email || '';
      phoneField.value = student.phone || '';
      genderField.value = student.gender || '';
      dobField.value = student.dob || '';
      classField.value = student.classId || '';
      enrollField.value = student.enrollDate || '';
      statusField.value = student.status || 'Active';
      addressField.value = student.address || '';
    }
  } else {
    setTodayValue(enrollField);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert('studentFormAlert');

    const name = nameField.value.trim();
    const classId = classField.value;
    if (!name) { showAlert('studentFormAlert', 'Full name is required.'); nameField.focus(); return; }
    if (!classId) { showAlert('studentFormAlert', 'Please select a class.'); classField.focus(); return; }

    const students = Storage.get('sms_students', []);
    const existingId = idField.value;

    const payload = {
      id: existingId || nextId('S', 'student'),
      name,
      email: emailField.value.trim(),
      phone: phoneField.value.trim(),
      gender: genderField.value,
      dob: dobField.value,
      classId,
      address: addressField.value.trim(),
      status: statusField.value || 'Active',
      enrollDate: enrollField.value || new Date().toISOString().slice(0, 10)
    };

    if (existingId) {
      const idx = students.findIndex(s => s.id === existingId);
      if (idx === -1) { showAlert('studentFormAlert', 'Student no longer exists.'); return; }
      students[idx] = payload;
      Storage.set('sms_students', students);
      showToast('Student updated successfully.', 'success');
    } else {
      students.push(payload);
      Storage.set('sms_students', students);
      showToast('Student added successfully.', 'success');
    }

    setTimeout(() => { window.location.href = 'list.html'; }, 400);
  });
})();
