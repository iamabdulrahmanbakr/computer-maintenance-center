/* ============================================================
   Computer Maintenance Center - script.js
   The page has no server, so the JavaScript does three jobs:
     1. It checks the form fields before the request is accepted.
     2. It shows a success message after a correct submit.
     3. It saves every request in localStorage and draws the list.
   ============================================================ */

/* The name of the key we use inside the browser storage. */
var STORAGE_KEY = "cmc_requests";

/* The patterns used to check the email and the phone number. */
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
var PHONE_PATTERN = /^[0-9+\s-]{8,15}$/;

/* ---------- 1. Elements of the page we work with ---------- */

var form = document.getElementById("request-form");
var message = document.getElementById("form-message");
var list = document.getElementById("request-list");
var emptyState = document.getElementById("empty-state");
var count = document.getElementById("request-count");

/* ---------- 2. Storage helpers ----------
   localStorage can only keep text, so the array of requests is
   turned into a JSON string before saving and back into an array
   when we read it. */

function getRequests() {
  var saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return [];
  }

  try {
    var data = JSON.parse(saved);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    /* If the stored text is damaged we start with an empty list. */
    return [];
  }
}

function saveRequests(requests) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

/* ---------- 3. Validation helpers ---------- */

/* Show an error under one field and mark the field in red. */
function showError(fieldId, text) {
  var input = document.getElementById(fieldId);
  var error = document.getElementById(fieldId + "-error");

  input.closest(".field").classList.add("invalid");
  error.textContent = text;
}

/* Remove the error of one field. */
function clearError(fieldId) {
  var input = document.getElementById(fieldId);
  var error = document.getElementById(fieldId + "-error");

  input.closest(".field").classList.remove("invalid");
  error.textContent = "";
}

/* Clear all errors, used before a new check. */
function clearAllErrors() {
  var ids = ["name", "email", "phone", "device", "problem", "description"];

  for (var i = 0; i < ids.length; i++) {
    clearError(ids[i]);
  }
}

/* Check every field and return true only when all of them are correct. */
function validateForm() {
  var name = document.getElementById("name").value.trim();
  var email = document.getElementById("email").value.trim();
  var phone = document.getElementById("phone").value.trim();
  var device = document.getElementById("device").value;
  var problem = document.getElementById("problem").value;
  var description = document.getElementById("description").value.trim();
  var valid = true;

  clearAllErrors();

  /* Full name: required and at least 3 letters. */
  if (name === "") {
    showError("name", "Please write your full name.");
    valid = false;
  } else if (name.length < 3) {
    showError("name", "The name is too short.");
    valid = false;
  }

  /* Email: required and must match the pattern. */
  if (email === "") {
    showError("email", "Please write your email.");
    valid = false;
  } else if (!EMAIL_PATTERN.test(email)) {
    showError("email", "Write a correct email, for example name@example.com.");
    valid = false;
  }

  /* Phone: required and digits only (spaces, + and - are allowed). */
  if (phone === "") {
    showError("phone", "Please write your phone number.");
    valid = false;
  } else if (!PHONE_PATTERN.test(phone)) {
    showError("phone", "Write a correct phone number, 8 to 15 digits.");
    valid = false;
  }

  /* The two lists need a real choice. */
  if (device === "") {
    showError("device", "Choose the device type.");
    valid = false;
  }

  if (problem === "") {
    showError("problem", "Choose the problem type.");
    valid = false;
  }

  /* Description: required and at least 10 characters. */
  if (description === "") {
    showError("description", "Please describe the problem.");
    valid = false;
  } else if (description.length < 10) {
    showError("description", "Add a few more words so we can help you.");
    valid = false;
  }

  return valid;
}

/* ---------- 4. Drawing the saved requests ---------- */

function formatDate(timestamp) {
  var date = new Date(timestamp);

  return date.toLocaleDateString("en-GB") + " at " +
    date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function renderRequests() {
  var requests = getRequests();

  /* Empty the list before drawing it again. */
  list.innerHTML = "";

  /* The counter and the empty message depend on the number of requests. */
  count.textContent = requests.length === 1 ? "1 request" : requests.length + " requests";
  emptyState.style.display = requests.length === 0 ? "block" : "none";

  /* Draw the newest request first. */
  for (var i = requests.length - 1; i >= 0; i--) {
    var request = requests[i];

    var item = document.createElement("li");
    item.className = "request-item";

    var info = document.createElement("div");
    info.innerHTML =
      "<h4>" + escapeHtml(request.name) + " - " + escapeHtml(request.device) + "</h4>" +
      "<p><strong>Problem:</strong> " + escapeHtml(request.problem) + "</p>" +
      "<p>" + escapeHtml(request.description) + "</p>" +
      '<p class="request-meta">' + escapeHtml(request.email) + " | " +
      escapeHtml(request.phone) + " | " + formatDate(request.createdAt) + "</p>";

    var deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("data-id", request.id);

    item.appendChild(info);
    item.appendChild(deleteButton);
    list.appendChild(item);
  }
}

/* Keep the text safe: < and > are replaced so a name or a
   description can never add HTML to the page. */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- 5. Submitting the form ---------- */

form.addEventListener("submit", function (event) {
  /* Stop the browser from reloading the page. */
  event.preventDefault();

  message.className = "form-message";
  message.textContent = "";

  if (!validateForm()) {
    message.className = "form-message error";
    message.textContent = "Please correct the fields marked in red.";
    return;
  }

  var request = {
    id: "req-" + Date.now(),
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    device: document.getElementById("device").value,
    problem: document.getElementById("problem").value,
    description: document.getElementById("description").value.trim(),
    createdAt: new Date().toISOString()
  };

  var requests = getRequests();
  requests.push(request);
  saveRequests(requests);

  form.reset();
  renderRequests();

  message.className = "form-message success";
  message.textContent =
    "Thank you " + request.name + ". Your request is saved and the team will contact you on " +
    request.phone + ".";

  /* Bring the saved list into view so the new request is easy to see. */
  document.getElementById("saved").scrollIntoView({ behavior: "smooth" });
});

/* ---------- 6. Deleting one request ---------- */

list.addEventListener("click", function (event) {
  var button = event.target.closest(".delete-btn");

  if (!button) {
    return;
  }

  var id = button.getAttribute("data-id");
  var requests = getRequests().filter(function (request) {
    return request.id !== id;
  });

  saveRequests(requests);
  renderRequests();
});

/* ---------- 7. First draw when the page opens ---------- */

renderRequests();
