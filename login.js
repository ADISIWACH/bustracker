const nameInput = document.getElementById("studentName");
const errorBox = document.getElementById("loginError");
const signInBtn = document.getElementById("signInBtn");
const datalist = document.getElementById("studentNames");

if (SSTAuth.isLoggedIn()) {
  window.location.href = "./mainpage.html";
}

SSTAuth.getStudentNames()
  .sort((a, b) => a.localeCompare(b))
  .forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    datalist.appendChild(option);
  });

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function attemptLogin() {
  errorBox.hidden = true;
  const name = nameInput.value.trim();

  if (!name) {
    showError("Please enter your name.");
    nameInput.focus();
    return;
  }

  if (SSTAuth.login(name)) {
    window.location.href = "./mainpage.html";
    return;
  }

  showError("Name not found. Enter your name exactly as it appears in the student list.");
  nameInput.focus();
}

signInBtn.addEventListener("click", (e) => {
  e.preventDefault();
  attemptLogin();
});

nameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    attemptLogin();
  }
});
