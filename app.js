const STORAGE_KEY = "pipeline-pilot-state-v1";
const STAGES = ["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"];

const sampleApplications = [
  {
    id: "demo-1",
    company: "Figma",
    role: "Product Operations Intern",
    stage: "Interview",
    type: "Internship",
    location: "Remote",
    salary: "$28/hr",
    link: "https://www.figma.com/careers/",
    appliedDate: offsetDate(-9),
    followUpDate: offsetDate(1),
    lastContactDate: offsetDate(-2),
    notes: "Recruiter call done. Prepare metrics story and collaboration example.",
    createdAt: Date.now() - 9 * 86400000
  },
  {
    id: "demo-2",
    company: "Notion",
    role: "Growth Analyst",
    stage: "Applied",
    type: "Full-time",
    location: "Bengaluru",
    salary: "12 LPA",
    link: "https://www.notion.so/careers",
    appliedDate: offsetDate(-14),
    followUpDate: offsetDate(-1),
    lastContactDate: "",
    notes: "Referral submitted. Follow up with recruiter if no response this week.",
    createdAt: Date.now() - 14 * 86400000
  },
  {
    id: "demo-3",
    company: "Razorpay",
    role: "Operations Associate",
    stage: "Assessment",
    type: "Full-time",
    location: "Hybrid",
    salary: "8.5 LPA",
    link: "https://razorpay.com/jobs/",
    appliedDate: offsetDate(-5),
    followUpDate: offsetDate(3),
    lastContactDate: offsetDate(-1),
    notes: "Finish case task. Focus on turnaround time, scale, and customer experience.",
    createdAt: Date.now() - 5 * 86400000
  }
];

const state = {
  applications: loadApplications(),
  filters: {
    search: "",
    stage: "all",
    sort: "priority"
  }
};

const elements = {
  form: document.querySelector("#application-form"),
  applicationId: document.querySelector("#application-id"),
  company: document.querySelector("#company"),
  role: document.querySelector("#role"),
  stage: document.querySelector("#stage"),
  type: document.querySelector("#type"),
  location: document.querySelector("#location"),
  salary: document.querySelector("#salary"),
  link: document.querySelector("#link"),
  appliedDate: document.querySelector("#appliedDate"),
  followUpDate: document.querySelector("#followUpDate"),
  lastContactDate: document.querySelector("#lastContactDate"),
  notes: document.querySelector("#notes"),
  saveButton: document.querySelector("#save-button"),
  cancelEdit: document.querySelector("#cancel-edit"),
  search: document.querySelector("#search-input"),
  stageFilter: document.querySelector("#stage-filter"),
  sortBy: document.querySelector("#sort-by"),
  applicationList: document.querySelector("#application-list"),
  emptyState: document.querySelector("#empty-state"),
  totalCount: document.querySelector("#total-count"),
  activeCount: document.querySelector("#active-count"),
  interviewCount: document.querySelector("#interview-count"),
  attentionCount: document.querySelector("#attention-count"),
  stageBreakdown: document.querySelector("#stage-breakdown"),
  priorityList: document.querySelector("#priority-list"),
  nextSteps: document.querySelector("#next-steps"),
  loadDemo: document.querySelector("#load-demo"),
  clearAll: document.querySelector("#clear-all"),
  exportData: document.querySelector("#export-data"),
  importTrigger: document.querySelector("#import-trigger"),
  importFile: document.querySelector("#import-file"),
  toast: document.querySelector("#toast")
};

let toastTimer;

render();
bindEvents();

function bindEvents() {
  elements.form.addEventListener("submit", handleFormSubmit);
  elements.cancelEdit.addEventListener("click", resetForm);
  elements.search.addEventListener("input", (event) => {
    state.filters.search = event.target.value.trim().toLowerCase();
    renderApplications();
  });
  elements.stageFilter.addEventListener("change", (event) => {
    state.filters.stage = event.target.value;
    renderApplications();
  });
  elements.sortBy.addEventListener("change", (event) => {
    state.filters.sort = event.target.value;
    renderApplications();
  });
  elements.applicationList.addEventListener("click", handleCardClick);
  elements.loadDemo.addEventListener("click", loadDemoData);
  elements.clearAll.addEventListener("click", clearBoard);
  elements.exportData.addEventListener("click", exportData);
  elements.importTrigger.addEventListener("click", () => elements.importFile.click());
  elements.importFile.addEventListener("change", importData);
}

function handleFormSubmit(event) {
  event.preventDefault();

  const payload = {
    id: elements.applicationId.value || generateId(),
    company: elements.company.value.trim(),
    role: elements.role.value.trim(),
    stage: elements.stage.value,
    type: elements.type.value,
    location: elements.location.value.trim(),
    salary: elements.salary.value.trim(),
    link: normalizeUrl(elements.link.value.trim()),
    appliedDate: elements.appliedDate.value,
    followUpDate: elements.followUpDate.value,
    lastContactDate: elements.lastContactDate.value,
    notes: elements.notes.value.trim(),
    createdAt: elements.applicationId.value
      ? getExistingCreatedAt(elements.applicationId.value)
      : Date.now()
  };

  if (!payload.company || !payload.role) {
    showToast("Company and role are required.");
    return;
  }

  const existingIndex = state.applications.findIndex((app) => app.id === payload.id);
  if (existingIndex >= 0) {
    state.applications[existingIndex] = payload;
    showToast("Application updated.");
  } else {
    state.applications.unshift(payload);
    showToast("Application added.");
  }

  saveApplications();
  resetForm();
  render();
}

function handleCardClick(event) {
  const action = event.target.dataset.action;
  const id = event.target.dataset.id;

  if (!action || !id) {
    return;
  }

  if (action === "edit") {
    startEdit(id);
  }

  if (action === "delete") {
    deleteApplication(id);
  }
}

function startEdit(id) {
  const app = state.applications.find((item) => item.id === id);
  if (!app) {
    return;
  }

  elements.applicationId.value = app.id;
  elements.company.value = app.company;
  elements.role.value = app.role;
  elements.stage.value = app.stage;
  elements.type.value = app.type;
  elements.location.value = app.location;
  elements.salary.value = app.salary;
  elements.link.value = app.link;
  elements.appliedDate.value = app.appliedDate;
  elements.followUpDate.value = app.followUpDate;
  elements.lastContactDate.value = app.lastContactDate;
  elements.notes.value = app.notes;
  elements.saveButton.textContent = "Update Application";
  elements.cancelEdit.classList.remove("hidden");
  elements.form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetForm() {
  elements.form.reset();
  elements.applicationId.value = "";
  elements.stage.value = "Wishlist";
  elements.type.value = "Internship";
  elements.saveButton.textContent = "Save Application";
  elements.cancelEdit.classList.add("hidden");
}

function deleteApplication(id) {
  const app = state.applications.find((item) => item.id === id);
  if (!app) {
    return;
  }

  const confirmed = window.confirm(`Delete ${app.company} - ${app.role}?`);
  if (!confirmed) {
    return;
  }

  state.applications = state.applications.filter((item) => item.id !== id);
  saveApplications();
  if (elements.applicationId.value === id) {
    resetForm();
  }
  render();
  showToast("Application removed.");
}

function loadDemoData() {
  if (state.applications.length > 0) {
    const confirmed = window.confirm(
      "Replace your current board with demo data? Export first if you want a backup."
    );
    if (!confirmed) {
      return;
    }
  }

  state.applications = sampleApplications.map((app) => ({ ...app }));
  saveApplications();
  resetForm();
  render();
  showToast("Demo data loaded.");
}

function clearBoard() {
  if (state.applications.length === 0) {
    showToast("The board is already empty.");
    return;
  }

  const confirmed = window.confirm("Clear every saved application from this browser?");
  if (!confirmed) {
    return;
  }

  state.applications = [];
  saveApplications();
  resetForm();
  render();
  showToast("Board cleared.");
}

function exportData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    applications: state.applications
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "pipeline-pilot-export.json";
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("Export ready.");
}

function importData(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const incoming = Array.isArray(parsed) ? parsed : parsed.applications;

      if (!Array.isArray(incoming)) {
        throw new Error("Invalid file format");
      }

      state.applications = incoming.map((app) => ({
        id: app.id || generateId(),
        company: app.company || "",
        role: app.role || "",
        stage: STAGES.includes(app.stage) ? app.stage : "Wishlist",
        type: app.type || "Internship",
        location: app.location || "",
        salary: app.salary || "",
        link: app.link || "",
        appliedDate: app.appliedDate || "",
        followUpDate: app.followUpDate || "",
        lastContactDate: app.lastContactDate || "",
        notes: app.notes || "",
        createdAt: Number(app.createdAt) || Date.now()
      }));

      saveApplications();
      resetForm();
      render();
      showToast("Import complete.");
    } catch (error) {
      console.error(error);
      showToast("Could not import that JSON file.");
    } finally {
      elements.importFile.value = "";
    }
  };
  reader.readAsText(file);
}

function render() {
  renderStats();
  renderApplications();
  renderInsights();
}

function renderStats() {
  const total = state.applications.length;
  const active = state.applications.filter((app) => !["Rejected", "Offer"].includes(app.stage)).length;
  const interviewing = state.applications.filter((app) =>
    ["Assessment", "Interview"].includes(app.stage)
  ).length;
  const needsAttention = state.applications.filter((app) => computePriority(app).score >= 30).length;

  elements.totalCount.textContent = String(total);
  elements.activeCount.textContent = String(active);
  elements.interviewCount.textContent = String(interviewing);
  elements.attentionCount.textContent = String(needsAttention);
}

function renderApplications() {
  const filtered = getFilteredApplications();
  elements.emptyState.classList.toggle("hidden", filtered.length > 0);
  elements.applicationList.innerHTML = filtered.map(renderCard).join("");
}

function renderInsights() {
  renderStageBreakdown();
  renderPriorityList();
  renderNextSteps();
}

function renderStageBreakdown() {
  const total = Math.max(state.applications.length, 1);

  elements.stageBreakdown.innerHTML = STAGES.map((stage) => {
    const count = state.applications.filter((app) => app.stage === stage).length;
    const width = `${(count / total) * 100}%`;

    return `
      <div class="stage-row">
        <div class="stage-row-header">
          <span>${escapeHtml(stage)}</span>
          <span>${count}</span>
        </div>
        <div class="stage-bar">
          <div class="stage-fill" style="width: ${width}"></div>
        </div>
      </div>
    `;
  }).join("");
}

function renderPriorityList() {
  const items = [...state.applications]
    .sort((left, right) => computePriority(right).score - computePriority(left).score)
    .slice(0, 3);

  if (items.length === 0) {
    elements.priorityList.innerHTML = `<p class="section-text">Your top priorities will show up here.</p>`;
    return;
  }

  elements.priorityList.innerHTML = items.map((app) => {
    const priority = computePriority(app);
    return `
      <article class="priority-item">
        <strong>${escapeHtml(app.company)} · ${escapeHtml(app.role)}</strong>
        <p>${escapeHtml(priority.reason)}</p>
      </article>
    `;
  }).join("");
}

function renderNextSteps() {
  const overdueFollowUps = state.applications.filter((app) => isOverdue(app.followUpDate)).length;
  const interviewCount = state.applications.filter((app) => app.stage === "Interview").length;
  const noFollowUpSet = state.applications.filter(
    (app) => app.stage === "Applied" && !app.followUpDate
  ).length;
  const rejectedCount = state.applications.filter((app) => app.stage === "Rejected").length;

  const suggestions = [];

  if (state.applications.length === 0) {
    suggestions.push("Add three target roles to create your first visible pipeline.");
  }
  if (overdueFollowUps > 0) {
    suggestions.push(`Follow up on ${overdueFollowUps} overdue application${overdueFollowUps > 1 ? "s" : ""}.`);
  }
  if (interviewCount > 0) {
    suggestions.push(`Prepare story-based answers for ${interviewCount} interview-stage role${interviewCount > 1 ? "s" : ""}.`);
  }
  if (noFollowUpSet > 0) {
    suggestions.push(`Set follow-up dates for ${noFollowUpSet} recently applied role${noFollowUpSet > 1 ? "s" : ""}.`);
  }
  if (state.applications.length > 0 && rejectedCount === 0) {
    suggestions.push("Keep outcome notes after each step so your next applications get sharper.");
  }
  if (suggestions.length === 0) {
    suggestions.push("The board looks healthy. Keep adding notes after each recruiter touchpoint.");
  }

  elements.nextSteps.innerHTML = suggestions.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function getFilteredApplications() {
  const filtered = state.applications.filter((app) => {
    const matchesStage = state.filters.stage === "all" || app.stage === state.filters.stage;
    const searchable = [
      app.company,
      app.role,
      app.location,
      app.notes,
      app.stage
    ]
      .join(" ")
      .toLowerCase();
    const matchesSearch = searchable.includes(state.filters.search);

    return matchesStage && matchesSearch;
  });

  const comparators = {
    priority: (left, right) => computePriority(right).score - computePriority(left).score,
    recent: (left, right) => (right.createdAt || 0) - (left.createdAt || 0),
    "follow-up": (left, right) => compareFollowUp(left.followUpDate, right.followUpDate),
    company: (left, right) => left.company.localeCompare(right.company)
  };

  return filtered.sort(comparators[state.filters.sort] || comparators.priority);
}

function renderCard(app) {
  const priority = computePriority(app);
  const relativeFollowUp = app.followUpDate
    ? `Follow-up ${describeDate(app.followUpDate).toLowerCase()}`
    : "No follow-up set";
  const relativeApplied = app.appliedDate
    ? `Applied ${describeDate(app.appliedDate).toLowerCase()}`
    : "Applied date not set";
  const overdueMarkup = isOverdue(app.followUpDate)
    ? `<span class="chip chip-overdue">Overdue</span>`
    : "";

  return `
    <article class="application-card">
      <div class="card-top">
        <div>
          <h3 class="card-company">${escapeHtml(app.company)}</h3>
          <div class="card-role">${escapeHtml(app.role)}</div>
        </div>
        <div class="chip-row">
          <span class="chip chip-stage">${escapeHtml(app.stage)}</span>
          <span class="chip chip-priority">${escapeHtml(priority.label)}</span>
          ${overdueMarkup}
        </div>
      </div>

      <div class="card-meta">
        <span>${escapeHtml(app.type)}${app.location ? ` · ${escapeHtml(app.location)}` : ""}</span>
        <span>${escapeHtml(relativeApplied)}</span>
      </div>

      <div class="card-meta">
        <span>${app.salary ? escapeHtml(app.salary) : "Compensation not noted"}</span>
        <span>${escapeHtml(relativeFollowUp)}</span>
      </div>

      ${app.notes ? `<p class="card-notes">${escapeHtml(app.notes)}</p>` : ""}

      <div class="card-bottom">
        <div class="card-actions">
          <button class="text-button" type="button" data-action="edit" data-id="${app.id}">
            Edit
          </button>
          <button
            class="text-button delete-button"
            type="button"
            data-action="delete"
            data-id="${app.id}"
          >
            Delete
          </button>
          ${
            app.link
              ? `<a class="card-link" href="${escapeAttribute(app.link)}" target="_blank" rel="noreferrer">Open listing</a>`
              : ""
          }
        </div>
        <span class="card-role">${escapeHtml(priority.reason)}</span>
      </div>
    </article>
  `;
}

function computePriority(app) {
  let score = 0;
  let reason = "This role is stable for now.";

  const stageBoost = {
    Wishlist: 8,
    Applied: 14,
    Assessment: 20,
    Interview: 28,
    Offer: 35,
    Rejected: -10
  };

  score += stageBoost[app.stage] || 0;

  if (app.followUpDate) {
    const days = daysUntil(app.followUpDate);
    if (days < 0) {
      score += 32 + Math.min(Math.abs(days), 7) * 2;
      reason = `Follow-up overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}.`;
    } else if (days <= 2) {
      score += 20 - days * 3;
      reason = `Follow-up due ${days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}.`;
    }
  } else if (app.stage === "Applied") {
    score += 10;
    reason = "No follow-up date set after applying.";
  }

  if (!app.lastContactDate && ["Applied", "Assessment", "Interview"].includes(app.stage)) {
    score += 6;
  }

  if (app.appliedDate && !app.followUpDate && daysUntil(app.appliedDate) < -10) {
    score += 10;
    reason = "Applied a while ago and still needs a next step.";
  }

  let label = "Steady";
  if (score >= 50) {
    label = "Urgent";
  } else if (score >= 30) {
    label = "High Priority";
  }

  return { score, label, reason };
}

function compareFollowUp(leftDate, rightDate) {
  if (!leftDate && !rightDate) {
    return 0;
  }
  if (!leftDate) {
    return 1;
  }
  if (!rightDate) {
    return -1;
  }
  return new Date(leftDate).getTime() - new Date(rightDate).getTime();
}

function daysUntil(dateValue) {
  if (!dateValue) {
    return Number.POSITIVE_INFINITY;
  }

  const today = startOfDay(new Date());
  const target = startOfDay(new Date(dateValue));
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function isOverdue(dateValue) {
  return Boolean(dateValue) && daysUntil(dateValue) < 0;
}

function describeDate(dateValue) {
  const days = daysUntil(dateValue);
  if (days === 0) {
    return "Today";
  }
  if (days > 0) {
    return `In ${days} day${days === 1 ? "" : "s"}`;
  }
  return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago`;
}

function loadApplications() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.applications));
}

function getExistingCreatedAt(id) {
  return state.applications.find((app) => app.id === id)?.createdAt || Date.now();
}

function normalizeUrl(value) {
  if (!value) {
    return "";
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  return `https://${value}`;
}

function generateId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `app-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("visible");
  }, 2200);
}

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function offsetDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}