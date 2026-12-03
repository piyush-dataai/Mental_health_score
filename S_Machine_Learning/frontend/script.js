const API_BASE = "http://127.0.0.1:8000";

const form = document.getElementById("form");
const submitBtn = document.getElementById("submit");
const resetBtn = document.getElementById("reset");
const alertBox = document.getElementById("alert");
const alertTitle = document.getElementById("alertTitle");
const alertText = document.getElementById("alertText");

const gauge = document.getElementById("gauge");
const gFill = document.getElementById("gFill");
const gNum = document.getElementById("gNum");
const verdict = document.getElementById("verdict");
const verdictTitle = document.getElementById("verdictTitle");
const verdictText = document.getElementById("verdictText");

const IDLE = {
  title: "Your score will appear here",
  text: "Fill in the form and press Estimate score. Higher is better.",
};

/* ---------- Sliders ---------- */
function syncSlider(input) {
  const min = +input.min, max = +input.max;
  input.style.setProperty("--p", ((input.value - min) / (max - min)) * 100 + "%");
  const out = form.querySelector(`[data-out="${input.id}"]`);
  if (out) out.textContent = `${input.value} h`;
}
form.querySelectorAll('input[type="range"]').forEach((r) => {
  syncSlider(r);
  r.addEventListener("input", () => syncSlider(r));
});

/* ---------- Field helpers ---------- */
function setError(name, message) {
  const slot = form.querySelector(`[data-err="${name}"]`);
  if (!slot) return false;
  slot.textContent = message;
  slot.closest(".field").classList.add("invalid");
  return true;
}
function clearErrors() {
  form.querySelectorAll(".err").forEach((e) => (e.textContent = ""));
  form.querySelectorAll(".invalid").forEach((f) => f.classList.remove("invalid"));
  alertBox.hidden = true;
}
function showAlert(title, text) {
  alertTitle.textContent = title;
  alertText.textContent = text;
  alertBox.hidden = false;
  alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
}
form.addEventListener("input", (e) => {
  const field = e.target.closest(".field");
  if (field && field.classList.contains("invalid")) {
    field.classList.remove("invalid");
    const slot = field.querySelector(".err");
    if (slot) slot.textContent = "";
  }
});

/* ---------- Read + validate (mirrors the Pydantic rules) ---------- */
function readForm() {
  const v = (n) => {
    const el = form.elements[n];
    return el && el.value !== undefined ? el.value.trim() : "";
  };
  const num = (n) => (v(n) === "" ? NaN : Number(v(n)));
  return {
    age: num("age"),
    gender: v("gender"),
    country: v("country"),
    academic_level: v("academic_level"),
    most_used_platform: v("most_used_platform"),
    purpose_of_use: v("purpose_of_use"),
    avg_daily_usage_hours: num("avg_daily_usage_hours"),
    daily_unlocks: num("daily_unlocks"),
    study_hours: num("study_hours"),
    physical_activity_hours: num("physical_activity_hours"),
    sleep_hours_per_night: num("sleep_hours_per_night"),
    stress_level: v("stress_level"),
  };
}

function validate(d) {
  const errors = {};
  if (!Number.isInteger(d.age)) errors.age = "Enter a whole number for age.";
  else if (d.age < 10 || d.age > 100) errors.age = "Age must be between 10 and 100.";

  if (!d.country) errors.country = "Enter a country.";
  if (!d.gender) errors.gender = "Choose one.";
  if (!d.academic_level) errors.academic_level = "Choose an academic level.";
  if (!d.most_used_platform) errors.most_used_platform = "Choose a platform.";
  if (!d.purpose_of_use) errors.purpose_of_use = "Choose a purpose.";
  if (!d.stress_level) errors.stress_level = "Choose a stress level.";

  if (!Number.isInteger(d.daily_unlocks) || d.daily_unlocks < 0)
    errors.daily_unlocks = "Enter a whole number, 0 or more.";

  ["avg_daily_usage_hours", "study_hours", "physical_activity_hours", "sleep_hours_per_night"].forEach((k) => {
    if (Number.isNaN(d[k]) || d[k] < 0 || d[k] > 24) errors[k] = "Hours must be between 0 and 24.";
  });
  return errors;
}

/* ---------- Result display ---------- */
function bandFor(score) {
  if (score >= 7) return {
    band: "high", title: "Doing well",
    text: "These habits point to a healthy balance. Keep protecting your sleep and offline time.",
  };
  if (score >= 5) return {
    band: "mid", title: "Under some strain",
    text: "Mixed signals. Small changes to screen time, sleep or activity could make a difference.",
  };
  return {
    band: "low", title: "Needs support",
    text: "These habits are linked with lower wellbeing. Consider talking to a counsellor or someone you trust.",
  };
}

let countRaf;
function showScore(score) {
  const clamped = Math.max(0, Math.min(10, score));
  const { band, title, text } = bandFor(score);

  gauge.dataset.state = "done";
  gauge.dataset.band = band;
  gFill.style.strokeDashoffset = 100 - clamped * 10;

  cancelAnimationFrame(countRaf);
  const start = performance.now(), dur = 1300;
  const tick = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    gNum.textContent = (score * eased).toFixed(1);
    if (t < 1) countRaf = requestAnimationFrame(tick);
    else gNum.textContent = score.toFixed(1);
  };
  countRaf = requestAnimationFrame(tick);

  verdictTitle.textContent = title;
  verdictText.textContent = text;
  verdict.classList.remove("reveal");
  void verdict.offsetWidth;
  verdict.classList.add("reveal");

  if (window.matchMedia("(max-width: 900px)").matches) {
    document.querySelector(".panel").scrollIntoView({ behavior: "smooth" });
  }
}

function resetResult() {
  cancelAnimationFrame(countRaf);
  gauge.dataset.state = "idle";
  delete gauge.dataset.band;
  gFill.style.strokeDashoffset = "";
  gNum.textContent = "–";
  verdictTitle.textContent = IDLE.title;
  verdictText.textContent = IDLE.text;
  verdict.classList.remove("reveal");
}

function setLoading(on) {
  submitBtn.disabled = on;
  submitBtn.classList.toggle("loading", on);
  submitBtn.setAttribute("aria-busy", on);
  if (on) {
    cancelAnimationFrame(countRaf);
    gauge.dataset.state = "loading";
    delete gauge.dataset.band;
    gNum.textContent = "0.0";
    verdictTitle.textContent = "Reading the numbers";
    verdictText.textContent = "The model is looking at habits, sleep and stress.";
    verdict.classList.remove("reveal");
  }
}

/* ---------- API errors ---------- */
function prettyField(name) {
  return name.replace(/_/g, " ");
}
function handleApiError(status, body) {
  // FastAPI validation errors: { detail: [{ loc: ["body", "age"], msg: "..." }] }
  if (status === 422 && body && Array.isArray(body.detail)) {
    let unmatched = [];
    body.detail.forEach((d) => {
      const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : null;
      const message = d.msg || "Invalid value.";
      if (!(field && setError(field, message))) unmatched.push(`${field ? prettyField(field) + ": " : ""}${message}`);
    });
    showAlert("Some answers need fixing", unmatched.length ? unmatched.join(" · ") : "Check the highlighted fields and try again.");
    const first = form.querySelector(".invalid");
    if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (status >= 500) {
    showAlert("The server hit a problem", "The model could not score this input. Check the FastAPI terminal for the traceback, then try again.");
    return;
  }
  const detail = body && typeof body.detail === "string" ? body.detail : `The server answered with status ${status}.`;
  showAlert("Request failed", detail);
}

/* ---------- Submit ---------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErrors();

  const data = readForm();
  const errors = validate(data);
  if (Object.keys(errors).length) {
    Object.entries(errors).forEach(([k, m]) => setError(k, m));
    form.querySelector(".invalid").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  setLoading(true);
  try {
    const res = await fetch(`${API_BASE}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    let body = null;
    try { body = await res.json(); } catch (_) { /* non-JSON error body */ }

    if (!res.ok) {
      resetResult();
      handleApiError(res.status, body);
      return;
    }
    const score = Number(body && body.predicted_mental_health_score);
    if (!Number.isFinite(score)) throw new Error("Unexpected response from server");
    showScore(score);
  } catch (err) {
    resetResult();
    if (err instanceof TypeError) {
      showAlert("Can't reach the server", `Start the backend with "py -m uvicorn main:app --reload" and check that it is running at ${API_BASE}.`);
    } else {
      showAlert("Something went wrong", err.message);
    }
  } finally {
    setLoading(false);
    if (gauge.dataset.state === "loading") resetResult();
  }
});

/* ---------- Reset ---------- */
resetBtn.addEventListener("click", () => {
  form.reset();
  form.querySelectorAll('input[type="range"]').forEach(syncSlider);
  clearErrors();
  resetResult();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
