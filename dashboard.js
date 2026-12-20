// ---------- Protect the page: only logged-in users can see it ----------
const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user) {
  window.location.href = "login.html";
}

document.getElementById("welcome").textContent = "Hello, " + user.name;

document.getElementById("logoutBtn").onclick = function (e) {
  e.preventDefault();
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
};

// ---------- Data ----------
const STUDENTS_KEY = "students";
let students = JSON.parse(localStorage.getItem(STUDENTS_KEY)) || [];
let editId = null; // id of the student being edited (null = adding new)

function saveStudents() {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
}

// Escape text so user input can't inject HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ---------- Elements ----------
const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");
const searchInput = document.getElementById("search");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");

// ---------- Render table + stats ----------
function render() {
  const keyword = searchInput.value.trim().toLowerCase();

  const list = students.filter(function (s) {
    return s.name.toLowerCase().includes(keyword) ||
           s.course.toLowerCase().includes(keyword);
  });

  if (list.length === 0) {
    table.innerHTML = '<tr><td colspan="6" class="empty">No students found.</td></tr>';
  } else {
    table.innerHTML = list.map(function (s, index) {
      return "<tr>" +
        "<td>" + (index + 1) + "</td>" +
        "<td>" + escapeHtml(s.name) + "</td>" +
        "<td>" + escapeHtml(s.email) + "</td>" +
        "<td>" + s.age + "</td>" +
        "<td>" + escapeHtml(s.course) + "</td>" +
        "<td>" +
          '<button class="btn btn-small" onclick="editStudent(' + s.id + ')">Edit</button> ' +
          '<button class="btn btn-small btn-danger" onclick="deleteStudent(' + s.id + ')">Delete</button>' +
        "</td>" +
      "</tr>";
    }).join("");
  }

  updateStats();
}

function updateStats() {
  const total = students.length;
  const courses = new Set(students.map(function (s) { return s.course; })).size;
  let avgAge = 0;
  if (total > 0) {
    const sum = students.reduce(function (acc, s) { return acc + s.age; }, 0);
    avgAge = Math.round(sum / total);
  }
  document.getElementById("statTotal").textContent = total;
  document.getElementById("statCourses").textContent = courses;
  document.getElementById("statAge").textContent = avgAge;
}

// ---------- Add / Update ----------
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    age: Number(document.getElementById("age").value),
    course: document.getElementById("course").value
  };

  if (editId === null) {
    data.id = Date.now();
    students.push(data);
  } else {
    students = students.map(function (s) {
      return s.id === editId ? Object.assign({}, s, data) : s;
    });
  }

  saveStudents();
  resetForm();
  render();
});

// ---------- Edit ----------
function editStudent(id) {
  const s = students.find(function (item) { return item.id === id; });
  if (!s) return;

  document.getElementById("name").value = s.name;
  document.getElementById("email").value = s.email;
  document.getElementById("age").value = s.age;
  document.getElementById("course").value = s.course;

  editId = id;
  formTitle.textContent = "Edit Student";
  saveBtn.textContent = "Update Student";
  cancelBtn.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- Delete ----------
function deleteStudent(id) {
  if (!confirm("Delete this student?")) return;
  students = students.filter(function (s) { return s.id !== id; });
  saveStudents();
  render();
}

// ---------- Cancel edit ----------
function resetForm() {
  form.reset();
  editId = null;
  formTitle.textContent = "Add Student";
  saveBtn.textContent = "Add Student";
  cancelBtn.classList.add("hidden");
}
cancelBtn.onclick = resetForm;

// ---------- Search ----------
searchInput.addEventListener("input", render);

// Start
render();
