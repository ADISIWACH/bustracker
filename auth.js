const SSTAuth = {
  getStudentNames() {
    if (typeof studentslist === "undefined") return [];
    return Object.values(studentslist).map((name) => String(name).trim());
  },

  findStudent(inputName) {
    const query = inputName.trim().toLowerCase();
    if (!query) return null;
    return (
      this.getStudentNames().find((name) => name.toLowerCase() === query) ||
      null
    );
  },

  login(inputName) {
    const match = this.findStudent(inputName);
    if (!match) return false;
    sessionStorage.setItem("studentName", match);
    return true;
  },

  getLoggedInStudent() {
    return sessionStorage.getItem("studentName");
  },

  isLoggedIn() {
    return !!this.getLoggedInStudent();
  },

  requireLogin(redirectTo = "./login.html") {
    if (!this.isLoggedIn()) {
      window.location.href = redirectTo;
      return false;
    }
    return true;
  },

  logout() {
    sessionStorage.removeItem("studentName");
    window.location.href = "./login.html";
  },
};

window.SSTAuth = SSTAuth;
