// ─── API helpers ────────────────────────────────────────────────
const api = {
  get:    url       => fetch(url).then(r => r.json()),
  post:   (url, d)  => fetch(url, { method:'POST',   headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) }).then(r => r.json()),
  put:    (url, d)  => fetch(url, { method:'PUT',    headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) }).then(r => r.json()),
  delete: url       => fetch(url, { method:'DELETE' }).then(r => r.json()),
};

// ─── Toast ──────────────────────────────────────────────────────
function toast(msg, type='success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `show ${type}`;
  setTimeout(() => t.className = '', 3000);
}

// ─── Nav ────────────────────────────────────────────────────────
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    const page = item.dataset.page;
    document.getElementById(`page-${page}`).classList.add('active');
    loadPage(page);
  });
});

function loadPage(page) {
  if (page === 'dashboard')   loadDashboard();
  if (page === 'students')    loadStudents();
  if (page === 'professors')  loadProfessors();
  if (page === 'departments') loadDepartments();
  if (page === 'courses')     loadCourses();
  if (page === 'enrollments') loadEnrollments();
}

// ─── Modal helpers ───────────────────────────────────────────────
function openModal(type) {
  document.getElementById(`modal-${type}`).classList.add('open');
  if (type === 'student')    populateDeptSelect('s-dept');
  if (type === 'professor')  populateDeptSelect('p-dept');
  if (type === 'course')     { populateDeptSelect('c-dept'); populateProfSelect('c-prof'); }
  if (type === 'enrollment') { populateStudentSelect(); populateCourseSelect(); }
}

function closeModal(type) {
  document.getElementById(`modal-${type}`).classList.remove('open');
  // Reset
  document.querySelectorAll(`#modal-${type} input, #modal-${type} select`).forEach(el => {
    if (el.type !== 'hidden') el.value = el.tagName === 'SELECT' ? el.options[0]?.value : '';
    if (el.type === 'hidden') el.value = '';
  });
}

// ─── Dashboard ──────────────────────────────────────────────────
async function loadDashboard() {
  const [students, professors, departments, courses] = await Promise.all([
    api.get('/api/students'), api.get('/api/professors'),
    api.get('/api/departments'), api.get('/api/courses'),
  ]);
  document.getElementById('stat-students').textContent    = students.length;
  document.getElementById('stat-professors').textContent  = professors.length;
  document.getElementById('stat-departments').textContent = departments.length;
  document.getElementById('stat-courses').textContent     = courses.length;
}

// ─── Students ───────────────────────────────────────────────────
async function loadStudents() {
  const data = await api.get('/api/students');
  const tbody = document.querySelector('#students-table tbody');
  tbody.innerHTML = data.map(s => `
    <tr>
      <td>${s.first_name} ${s.last_name}</td>
      <td>${s.email}</td>
      <td>${s.department_name || '—'}</td>
      <td>${s.enroll_year}</td>
      <td><span class="badge ${s.status === 'active' ? 'badge-green' : s.status === 'graduated' ? 'badge-blue' : 'badge-red'}">${s.status}</span></td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="editStudent(${s.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteStudent(${s.id})">Delete</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No records</td></tr>';
}

async function editStudent(id) {
  const s = await api.get(`/api/students/${id}`);
  document.getElementById('student-id').value = id;
  document.getElementById('student-modal-title').textContent = 'Edit Student';
  document.getElementById('s-first').value  = s.first_name;
  document.getElementById('s-last').value   = s.last_name;
  document.getElementById('s-email').value  = s.email;
  document.getElementById('s-phone').value  = s.phone || '';
  document.getElementById('s-year').value   = s.enroll_year;
  document.getElementById('s-status').value = s.status;
  await populateDeptSelect('s-dept', s.department_id);
  document.getElementById('modal-student').classList.add('open');
}

async function saveStudent() {
  const id = document.getElementById('student-id').value;
  const body = {
    first_name:    document.getElementById('s-first').value,
    last_name:     document.getElementById('s-last').value,
    email:         document.getElementById('s-email').value,
    phone:         document.getElementById('s-phone').value,
    department_id: document.getElementById('s-dept').value || null,
    enroll_year:   document.getElementById('s-year').value,
    status:        document.getElementById('s-status').value,
  };
  if (!body.first_name || !body.last_name || !body.email || !body.enroll_year)
    return toast('Please fill required fields', 'error');
  try {
    if (id) await api.put(`/api/students/${id}`, body);
    else     await api.post('/api/students', body);
    toast(id ? 'Student updated!' : 'Student added!');
    closeModal('student');
    loadStudents();
    document.getElementById('student-modal-title').textContent = 'Add Student';
  } catch(e) { toast('Error saving student', 'error'); }
}

async function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  await api.delete(`/api/students/${id}`);
  toast('Student deleted');
  loadStudents();
}

// ─── Professors ─────────────────────────────────────────────────
async function loadProfessors() {
  const data = await api.get('/api/professors');
  const tbody = document.querySelector('#professors-table tbody');
  tbody.innerHTML = data.map(p => `
    <tr>
      <td>${p.first_name} ${p.last_name}</td>
      <td>${p.email}</td>
      <td>${p.department_name || '—'}</td>
      <td>${p.specialization || '—'}</td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="editProfessor(${p.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteProfessor(${p.id})">Delete</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No records</td></tr>';
}

async function editProfessor(id) {
  const p = await api.get(`/api/professors/${id}`);
  document.getElementById('professor-id').value = id;
  document.getElementById('professor-modal-title').textContent = 'Edit Professor';
  document.getElementById('p-first').value = p.first_name;
  document.getElementById('p-last').value  = p.last_name;
  document.getElementById('p-email').value = p.email;
  document.getElementById('p-phone').value = p.phone || '';
  document.getElementById('p-spec').value  = p.specialization || '';
  await populateDeptSelect('p-dept', p.department_id);
  document.getElementById('modal-professor').classList.add('open');
}

async function saveProfessor() {
  const id = document.getElementById('professor-id').value;
  const body = {
    first_name:    document.getElementById('p-first').value,
    last_name:     document.getElementById('p-last').value,
    email:         document.getElementById('p-email').value,
    phone:         document.getElementById('p-phone').value,
    department_id: document.getElementById('p-dept').value || null,
    specialization:document.getElementById('p-spec').value,
  };
  if (!body.first_name || !body.last_name || !body.email)
    return toast('Please fill required fields', 'error');
  try {
    if (id) await api.put(`/api/professors/${id}`, body);
    else     await api.post('/api/professors', body);
    toast(id ? 'Professor updated!' : 'Professor added!');
    closeModal('professor');
    loadProfessors();
    document.getElementById('professor-modal-title').textContent = 'Add Professor';
  } catch(e) { toast('Error saving professor', 'error'); }
}

async function deleteProfessor(id) {
  if (!confirm('Delete this professor?')) return;
  await api.delete(`/api/professors/${id}`);
  toast('Professor deleted');
  loadProfessors();
}

// ─── Departments ─────────────────────────────────────────────────
async function loadDepartments() {
  const data = await api.get('/api/departments');
  const tbody = document.querySelector('#departments-table tbody');
  tbody.innerHTML = data.map(d => `
    <tr>
      <td>${d.name}</td>
      <td><span class="badge badge-blue">${d.code}</span></td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="editDepartment(${d.id},'${d.name}','${d.code}')">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteDepartment(${d.id})">Delete</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="3" style="text-align:center;color:var(--text-muted)">No records</td></tr>';
}

function editDepartment(id, name, code) {
  document.getElementById('department-id').value = id;
  document.getElementById('department-modal-title').textContent = 'Edit Department';
  document.getElementById('d-name').value = name;
  document.getElementById('d-code').value = code;
  document.getElementById('modal-department').classList.add('open');
}

async function saveDepartment() {
  const id   = document.getElementById('department-id').value;
  const name = document.getElementById('d-name').value;
  const code = document.getElementById('d-code').value;
  if (!name || !code) return toast('Name and code are required', 'error');
  try {
    if (id) await api.put(`/api/departments/${id}`, { name, code });
    else     await api.post('/api/departments', { name, code });
    toast(id ? 'Department updated!' : 'Department added!');
    closeModal('department');
    loadDepartments();
    document.getElementById('department-modal-title').textContent = 'Add Department';
  } catch(e) { toast('Error saving department', 'error'); }
}

async function deleteDepartment(id) {
  if (!confirm('Delete this department?')) return;
  await api.delete(`/api/departments/${id}`);
  toast('Department deleted');
  loadDepartments();
}

// ─── Courses ─────────────────────────────────────────────────────
async function loadCourses() {
  const data = await api.get('/api/courses');
  const tbody = document.querySelector('#courses-table tbody');
  tbody.innerHTML = data.map(c => `
    <tr>
      <td>${c.name}</td>
      <td><span class="badge badge-blue">${c.code}</span></td>
      <td>${c.credits}</td>
      <td>${c.department_name || '—'}</td>
      <td>${c.professor_name || '—'}</td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="editCourse(${c.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteCourse(${c.id})">Delete</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No records</td></tr>';
}

async function editCourse(id) {
  const c = await api.get(`/api/courses/${id}`);
  document.getElementById('course-id').value = id;
  document.getElementById('course-modal-title').textContent = 'Edit Course';
  document.getElementById('c-name').value    = c.name;
  document.getElementById('c-code').value    = c.code;
  document.getElementById('c-credits').value = c.credits;
  await populateDeptSelect('c-dept', c.department_id);
  await populateProfSelect('c-prof', c.professor_id);
  document.getElementById('modal-course').classList.add('open');
}

async function saveCourse() {
  const id = document.getElementById('course-id').value;
  const body = {
    name:          document.getElementById('c-name').value,
    code:          document.getElementById('c-code').value,
    credits:       document.getElementById('c-credits').value || 3,
    department_id: document.getElementById('c-dept').value || null,
    professor_id:  document.getElementById('c-prof').value || null,
  };
  if (!body.name || !body.code) return toast('Name and code are required', 'error');
  try {
    if (id) await api.put(`/api/courses/${id}`, body);
    else     await api.post('/api/courses', body);
    toast(id ? 'Course updated!' : 'Course added!');
    closeModal('course');
    loadCourses();
    document.getElementById('course-modal-title').textContent = 'Add Course';
  } catch(e) { toast('Error saving course', 'error'); }
}

async function deleteCourse(id) {
  if (!confirm('Delete this course?')) return;
  await api.delete(`/api/courses/${id}`);
  toast('Course deleted');
  loadCourses();
}

// ─── Enrollments ─────────────────────────────────────────────────
async function loadEnrollments() {
  const data = await api.get('/api/enrollments');
  const tbody = document.querySelector('#enrollments-table tbody');
  tbody.innerHTML = data.map(e => `
    <tr>
      <td>${e.student_name}</td>
      <td>${e.course_name} <span class="badge badge-blue" style="margin-left:6px">${e.course_code}</span></td>
      <td>${e.grade !== null ? `<span class="badge ${e.grade >= 60 ? 'badge-green' : 'badge-red'}">${e.grade}</span>` : '—'}</td>
      <td>${new Date(e.enrolled_at).toLocaleDateString()}</td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="editGrade(${e.id}, ${e.grade || ''})">Grade</button>
        <button class="btn btn-danger btn-sm" onclick="deleteEnrollment(${e.id})">Remove</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No records</td></tr>';
}

function editGrade(id, grade) {
  const g = prompt('Enter grade (0-100):', grade || '');
  if (g === null) return;
  
  // Validate before sending
  const parsed = parseFloat(g);
  if (g.trim() === '' || isNaN(parsed) || parsed < 0 || parsed > 100) {
    toast('Grade must be a number between 0 and 100', 'error');
    return;
  }

  api.put(`/api/enrollments/${id}`, { grade: parsed })
    .then(res => {
      if (res.error) {
        toast(res.error, 'error');
      } else {
        toast('Grade updated!');
        loadEnrollments();
      }
    })
    .catch(() => toast('Error updating grade', 'error'));
}
async function saveEnrollment() {
  const body = {
    student_id: document.getElementById('e-student').value,
    course_id:  document.getElementById('e-course').value,
    grade:      document.getElementById('e-grade').value || null,
  };
  if (!body.student_id || !body.course_id) return toast('Select student and course', 'error');
  try {
    await api.post('/api/enrollments', body);
    toast('Student enrolled!');
    closeModal('enrollment');
    loadEnrollments();
  } catch(e) { toast('Error enrolling student', 'error'); }
}

async function deleteEnrollment(id) {
  if (!confirm('Remove this enrollment?')) return;
  await api.delete(`/api/enrollments/${id}`);
  toast('Enrollment removed');
  loadEnrollments();
}

// ─── Select populators ───────────────────────────────────────────
async function populateDeptSelect(elId, selectedId = null) {
  const depts = await api.get('/api/departments');
  const sel   = document.getElementById(elId);
  sel.innerHTML = '<option value="">— None —</option>' +
    depts.map(d => `<option value="${d.id}" ${d.id == selectedId ? 'selected' : ''}>${d.name}</option>`).join('');
}

async function populateProfSelect(elId, selectedId = null) {
  const profs = await api.get('/api/professors');
  const sel   = document.getElementById(elId);
  sel.innerHTML = '<option value="">— None —</option>' +
    profs.map(p => `<option value="${p.id}" ${p.id == selectedId ? 'selected' : ''}>${p.first_name} ${p.last_name}</option>`).join('');
}

async function populateStudentSelect() {
  const students = await api.get('/api/students');
  const sel      = document.getElementById('e-student');
  sel.innerHTML  = '<option value="">Select student…</option>' +
    students.map(s => `<option value="${s.id}">${s.first_name} ${s.last_name}</option>`).join('');
}

async function populateCourseSelect() {
  const courses = await api.get('/api/courses');
  const sel     = document.getElementById('e-course');
  sel.innerHTML = '<option value="">Select course…</option>' +
    courses.map(c => `<option value="${c.id}">${c.name} (${c.code})</option>`).join('');
}

// ─── Table filter ────────────────────────────────────────────────
function filterTable(tableId, query) {
  const rows = document.querySelectorAll(`#${tableId} tbody tr`);
  const q = query.toLowerCase();
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

// ─── Close modal on overlay click ───────────────────────────────
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) {
      const type = overlay.id.replace('modal-', '');
      closeModal(type);
    }
  });
});

// ─── Init ────────────────────────────────────────────────────────
loadDashboard();
