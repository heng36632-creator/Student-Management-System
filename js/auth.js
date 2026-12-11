/* ========== Auth ========== */
(function () {
  const session = getSession();
  // If already logged in and on login page, go to dashboard
  if (
    session &&
    window.location.pathname.toLowerCase().endsWith("login.html")
  ) {
    window.location.href = "dashboard.html";
    return;
  }

  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hideAlert("loginAlert");

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (!username || !password) {
      showAlert("loginAlert", "Please enter both username and password.");
      return;
    }

    // Demo credentials (front-end only)
    const validUser = "admin";
    const validPass = "admin124";

    if (username.toLowerCase() === validUser && password === validPass) {
      Storage.set("sms_session", {
        username: "admin",
        name: "Admin User",
        role: "Administrator",
        loginAt: new Date().toISOString(),
      });
      window.location.href = "dashboard.html";
    } else {
      showAlert(
        "loginAlert",
        "Invalid username or password. Try the demo credentials shown below.",
      );
    }
  });
})();
