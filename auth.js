// ---------- Simple frontend-only authentication (localStorage) ----------
// NOTE: This is for learning/demo only. Real apps must use a backend.

const USERS_KEY = "users";
const SESSION_KEY = "currentUser";

// Get all registered users
function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

// Create a default demo user the first time
if (getUsers().length === 0) {
  localStorage.setItem(USERS_KEY, JSON.stringify([
    { name: "Admin", email: "admin@school.com", password: "admin123" }
  ]));
}

// If already logged in, go straight to the dashboard
if (localStorage.getItem(SESSION_KEY)) {
  window.location.href = "dashboard.html";
}

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// Switch between login and register forms
document.getElementById("showRegister").onclick = function () {
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
};
document.getElementById("showLogin").onclick = function () {
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
};

// ---------- Login ----------
loginForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const msg = document.getElementById("loginMsg");

  const user = getUsers().find(function (u) {
    return u.email === email && u.password === password;
  });

  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
    window.location.href = "dashboard.html";
  } else {
    msg.textContent = "Invalid email or password.";
  }
});

// ---------- Register ----------
registerForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;
  const msg = document.getElementById("registerMsg");

  const users = getUsers();

  if (users.some(function (u) { return u.email === email; })) {
    msg.className = "message error";
    msg.textContent = "This email is already registered.";
    return;
  }

  users.push({ name: name, email: email, password: password });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  msg.className = "message success";
  msg.textContent = "Account created! You can login now.";
  registerForm.reset();
});
