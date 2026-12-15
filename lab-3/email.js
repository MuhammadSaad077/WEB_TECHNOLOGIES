const email = document.querySelector("#email");
const feedback = document.querySelector("#feedback");

// Check a common email format. A match cannot prove that the inbox exists.
const pattern = /^[\w%+-]+(?:\.[\w%+-]+)*@[a-z\d]+(?:-[a-z\d]+)*(?:\.[a-z\d]+(?:-[a-z\d]+)*)*\.[a-z]{2,}$/i;

function validateEmail() {
  const value = email.value.trim();
  if (value === "") {
    feedback.textContent = "Enter an address to check its format.";
    feedback.className = "";
    email.removeAttribute("aria-invalid");
    return;
  }

  const valid = pattern.test(value);
  email.setAttribute("aria-invalid", String(!valid));
  feedback.className = valid ? "valid" : "invalid";
  feedback.textContent = valid
    ? "✓ Valid email format."
    : "Invalid email. Use a format like name@example.com.";
}

email.addEventListener("input", validateEmail);
