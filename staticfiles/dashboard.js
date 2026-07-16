/* =====================================================
   CONFIG + MOCK DATA
   Replace this block with a fetch() to your Django
   endpoints, e.g.:
     const res = await fetch('/admin-panel/api/tickets/');
     tickets = await res.json();
   Keep the same field names and everything below works
   unchanged.
===================================================== */
const ADMIN_NAME = "R. Fernando";
const TOTAL_CAPACITY = 500; // total tickets available for the event

let tickets = [
  {
    id: 100241,
    email: "nadeesha.perera@gmail.com",
    slip: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600",
    status: "pending",
    submitted: "2026-07-13T18:22:00",
    code: null,
    confirmedBy: null,
  },
  {
    id: 100242,
    email: "kasun.jay@gmail.com",
    slip: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600",
    status: "confirmed",
    submitted: "2026-07-13T14:05:00",
    code: "482913",
    confirmedBy: "R. Fernando",
  },
  {
    id: 100243,
    email: "amaya.wick@gmail.com",
    slip: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=600",
    status: "pending",
    submitted: "2026-07-13T20:41:00",
    code: null,
    confirmedBy: null,
  },
  {
    id: 100244,
    email: "ruwan.desilva@gmail.com",
    slip: "https://images.unsplash.com/photo-1607863680198-23d4b2565df0?w=600",
    status: "rejected",
    submitted: "2026-07-12T09:15:00",
    code: null,
    confirmedBy: null,
  },
  {
    id: 100245,
    email: "isuri.fernando@gmail.com",
    slip: "https://images.unsplash.com/photo-1518131945788-9cf0b30ac1c5?w=600",
    status: "pending",
    submitted: "2026-07-14T08:02:00",
    code: null,
    confirmedBy: null,
  },
  {
    id: 100246,
    email: "tharindu.k@gmail.com",
    slip: "https://images.unsplash.com/photo-1611095973763-414019e72400?w=600",
    status: "confirmed",
    submitted: "2026-07-11T11:30:00",
    code: "739205",
    confirmedBy: "S. Perera",
  },
  {
    id: 100247,
    email: "dilini.raj@gmail.com",
    slip: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600",
    status: "hold",
    submitted: "2026-07-10T16:44:00",
    code: "915482",
    confirmedBy: "R. Fernando",
  },
];

let slipFilter = "all";
let slipSearch = "";
let ticketFilter = "all";
let ticketSearch = "";

/* pending action waiting on modal confirmation */
let pendingAction = null; // { ticketId, targetStatus }

/* =====================================================
   ELEMENTS
===================================================== */
const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");

const statsRow = document.getElementById("statsRow");
const recentSlipsList = document.getElementById("recentSlipsList");
const recentTicketsList = document.getElementById("recentTicketsList");
const navSlipsCount = document.getElementById("navSlipsCount");
const navTicketsCount = document.getElementById("navTicketsCount");

const slipsTableBody = document.getElementById("slipsTableBody");
const slipsEmpty = document.getElementById("slipsEmpty");
const slipTabs = document.getElementById("slipTabs");
const slipSearchInput = document.getElementById("slipSearch");

const ticketsTableBody = document.getElementById("ticketsTableBody");
const ticketsEmpty = document.getElementById("ticketsEmpty");
const ticketTabs = document.getElementById("ticketTabs");
const ticketSearchInput = document.getElementById("ticketSearch");

const overlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const modalImage = document.getElementById("modalImage");
const modalSlipLink = document.getElementById("modalSlipLink");
const modalEmail = document.getElementById("modalEmail");
const modalId = document.getElementById("modalId");
const modalDate = document.getElementById("modalDate");
const modalStatusBadge = document.getElementById("modalStatusBadge");
const modalCodeRow = document.getElementById("modalCodeRow");
const modalCodeInline = document.getElementById("modalCodeInline");
const actionQuestion = document.getElementById("actionQuestion");
const confirmBtn = document.getElementById("confirmBtn");
const cancelBtn = document.getElementById("cancelBtn");
const modalNote = document.getElementById("modalNote");
const toast = document.getElementById("toast");

document.getElementById("adminName").textContent = ADMIN_NAME;

/* =====================================================
   NAVIGATION
===================================================== */
navItems.forEach((item) => {
  item.addEventListener("click", () => {
    navItems.forEach((n) => n.classList.remove("is-active"));
    item.classList.add("is-active");
    pages.forEach((p) => p.classList.remove("is-active"));
    document
      .getElementById(`page-${item.dataset.page}`)
      .classList.add("is-active");
  });
});

/* =====================================================
   HELPERS
===================================================== */
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function generateSixDigitCode() {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (tickets.some((t) => t.code === code));
  return code;
}

const STATUS_LABEL = {
  pending: "Pending",
  confirmed: "Confirmed",
  hold: "Hold",
  rejected: "Rejected",
};

/* =====================================================
   RENDER: dashboard
===================================================== */
function renderDashboard() {
  const registeredClients = new Set(tickets.map((t) => t.email)).size;
  const sold = tickets.filter(
    (t) => t.status === "confirmed" || t.status === "hold",
  ).length;
  const available = Math.max(TOTAL_CAPACITY - sold, 0);

  const cards = [
    {
      icon: "&#128100;",
      label: "Registered clients",
      value: registeredClients,
      foot: "Unique buyer emails on file",
      color: "var(--gold-soft)",
    },
    {
      icon: "&#127915;",
      label: "Tickets sold",
      value: sold,
      foot: `${sold} of ${TOTAL_CAPACITY} allocated`,
      color: "var(--status-confirmed)",
    },
    {
      icon: "&#127903;",
      label: "Available tickets",
      value: available,
      foot: `Out of ${TOTAL_CAPACITY} total capacity`,
      color: "var(--status-pending)",
    },
  ];

  statsRow.innerHTML = cards
    .map(
      (c) => `
    <div class="stat-card" style="--stub-color:${c.color}">
      <span class="stat-icon">${c.icon}</span>
      <span class="stat-label">${c.label}</span>
      <span class="stat-value">${c.value}</span>
      <span class="stat-foot">${c.foot}</span>
    </div>
  `,
    )
    .join("");

  const recentSlips = [...tickets]
    .sort((a, b) => new Date(b.submitted) - new Date(a.submitted))
    .slice(0, 5);
  recentSlipsList.innerHTML =
    recentSlips
      .map(
        (t) => `
    <li>
      <span class="li-email">${t.email}</span>
      <span class="li-meta">${formatDate(t.submitted)}</span>
    </li>
  `,
      )
      .join("") || `<li class="cell-muted">No submissions yet.</li>`;

  const recentIssued = tickets
    .filter((t) => t.code)
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);
  recentTicketsList.innerHTML =
    recentIssued
      .map(
        (t) => `
    <li>
      <span class="li-email">${t.email}</span>
      <span class="li-meta">${t.code}</span>
    </li>
  `,
      )
      .join("") || `<li class="cell-muted">No tickets issued yet.</li>`;

  navSlipsCount.textContent = tickets.filter(
    (t) => t.status === "pending",
  ).length;
  navTicketsCount.textContent = tickets.filter((t) => t.code).length;
}

/* =====================================================
   RENDER: upload slips table
===================================================== */
function getFilteredSlips() {
  return tickets
    .filter((t) => {
      const matchesFilter = slipFilter === "all" || t.status === slipFilter;
      const q = slipSearch.trim().toLowerCase();
      const matchesSearch = !q || t.email.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => new Date(b.submitted) - new Date(a.submitted));
}

function renderSlipsTable() {
  const list = getFilteredSlips();
  slipsEmpty.hidden = list.length !== 0;
  slipsTableBody.parentElement.parentElement.querySelector("table")
    ? null
    : null;

  slipsTableBody.innerHTML = list
    .map(
      (t) => `
    <tr>
      <td class="cell-email">${t.email}</td>
      <td class="cell-meta">${formatDate(t.submitted)}</td>
      <td><button class="view-slip-btn" data-view="${t.id}">View slip</button></td>
      <td><span class="status-badge status-${t.status}">${STATUS_LABEL[t.status]}</span></td>
      <td>
        <div class="action-cell">
          <button class="mini-action confirm" data-act="${t.id}:confirmed" ${t.status === "confirmed" ? "disabled" : ""}>Confirm</button>
          <button class="mini-action pending" data-act="${t.id}:pending" ${t.status === "pending" ? "disabled" : ""}>Pending</button>
          <button class="mini-action hold" data-act="${t.id}:hold" ${t.status === "hold" ? "disabled" : ""}>Hold</button>
          <button class="mini-action reject" data-act="${t.id}:rejected" ${t.status === "rejected" ? "disabled" : ""}>Reject</button>
        </div>
      </td>
    </tr>
  `,
    )
    .join("");

  document.querySelectorAll("#page-slips [data-view]").forEach((btn) => {
    btn.addEventListener("click", () =>
      openModal(Number(btn.dataset.view), null),
    );
  });
  document.querySelectorAll("#page-slips [data-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [id, status] = btn.dataset.act.split(":");
      openModal(Number(id), status);
    });
  });
}

/* =====================================================
   RENDER: issued tickets table
===================================================== */
function getFilteredIssued() {
  return tickets
    .filter((t) => {
      if (!t.code) return false; // only tickets that actually have a code
      const matchesFilter = ticketFilter === "all" || t.status === ticketFilter;
      const q = ticketSearch.trim().toLowerCase();
      const matchesSearch =
        !q || t.email.toLowerCase().includes(q) || t.code.includes(q);
      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => b.id - a.id);
}

function renderTicketsTable() {
  const list = getFilteredIssued();
  ticketsEmpty.hidden = list.length !== 0;

  ticketsTableBody.innerHTML = list
    .map(
      (t) => `
    <tr>
      <td class="cell-email">${t.email}</td>
      <td class="cell-code">${t.code}</td>
      <td class="cell-meta">${t.confirmedBy || "—"}</td>
      <td><button class="view-slip-btn" data-view="${t.id}">View slip</button></td>
      <td><span class="status-badge status-${t.status}">${STATUS_LABEL[t.status]}</span></td>
      <td>
        <div class="action-cell">
          ${
            t.status === "hold"
              ? `<button class="mini-action confirm" data-act="${t.id}:confirmed">Reactivate</button>`
              : `<button class="mini-action hold" data-act="${t.id}:hold">Hold</button>`
          }
        </div>
      </td>
    </tr>
  `,
    )
    .join("");

  document.querySelectorAll("#page-tickets [data-view]").forEach((btn) => {
    btn.addEventListener("click", () =>
      openModal(Number(btn.dataset.view), null),
    );
  });
  document.querySelectorAll("#page-tickets [data-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [id, status] = btn.dataset.act.split(":");
      openModal(Number(id), status);
    });
  });
}

function renderAll() {
  renderDashboard();
  renderSlipsTable();
  renderTicketsTable();
}

/* =====================================================
   FILTER / SEARCH — Upload Slips
===================================================== */
slipTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  slipTabs
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("is-active"));
  btn.classList.add("is-active");
  slipFilter = btn.dataset.filter;
  renderSlipsTable();
});

slipSearchInput.addEventListener("input", (e) => {
  slipSearch = e.target.value;
  renderSlipsTable();
});

/* =====================================================
   FILTER / SEARCH — Issued Tickets
===================================================== */
ticketTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  ticketTabs
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("is-active"));
  btn.classList.add("is-active");
  ticketFilter = btn.dataset.filter;
  renderTicketsTable();
});

ticketSearchInput.addEventListener("input", (e) => {
  ticketSearch = e.target.value;
  renderTicketsTable();
});

/* =====================================================
   MODAL (shared: view-only when targetStatus is null,
   confirm/cancel action when targetStatus is set)

   Wire to Django like this:
     confirmBtn.addEventListener("click", async () => {
       const res = await fetch(`/admin-panel/tickets/${pendingAction.ticketId}/status/`, {
         method: "POST",
         headers: {
           "Content-Type": "application/json",
           "X-CSRFToken": getCookie("csrftoken")
         },
         body: JSON.stringify({ status: pendingAction.targetStatus })
       });
       const data = await res.json(); // { status, code, confirmed_by }
       ...update local ticket + re-render...
     });
===================================================== */
function openModal(id, targetStatus) {
  const t = tickets.find((x) => x.id === id);
  if (!t) return;

  pendingAction = targetStatus ? { ticketId: id, targetStatus } : null;

  modalImage.src = t.slip;
  modalImage.alt = `Payment slip from ${t.email}`;
  modalSlipLink.href = t.slip;
  modalEmail.textContent = t.email;
  modalId.textContent = `#${t.id}`;
  modalDate.textContent = formatDate(t.submitted);

  modalStatusBadge.textContent = STATUS_LABEL[t.status];
  modalStatusBadge.className = `modal-status-badge status-${t.status}`;

  if (t.code) {
    modalCodeRow.hidden = false;
    modalCodeInline.textContent = t.code;
  } else {
    modalCodeRow.hidden = true;
  }

  modalNote.textContent = "";

  if (targetStatus) {
    actionQuestion.hidden = false;
    actionQuestion.innerHTML = `Mark this submission as <strong>${STATUS_LABEL[targetStatus]}</strong>${targetStatus === "confirmed" && !t.code ? " and email a new ticket code to the buyer" : ""}?`;
    confirmBtn.hidden = false;
    cancelBtn.textContent = "Cancel";
    confirmBtn.textContent = "Confirm";
  } else {
    actionQuestion.hidden = true;
    actionQuestion.innerHTML = "";
    confirmBtn.hidden = true;
    cancelBtn.textContent = "Close";
  }

  overlay.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  overlay.hidden = true;
  document.body.style.overflow = "";
  pendingAction = null;
}

modalClose.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !overlay.hidden) closeModal();
});

confirmBtn.addEventListener("click", () => {
  if (!pendingAction) return;
  const t = tickets.find((x) => x.id === pendingAction.ticketId);
  if (!t) return;

  const targetStatus = pendingAction.targetStatus;
  t.status = targetStatus;

  if (targetStatus === "confirmed") {
    if (!t.code) t.code = generateSixDigitCode();
    t.confirmedBy = ADMIN_NAME;
    showToast(`Confirmed — code ${t.code} emailed to ${t.email}`);
  } else if (targetStatus === "rejected") {
    showToast(`Submission from ${t.email} marked as rejected`);
  } else if (targetStatus === "hold") {
    showToast(`${t.email} placed on hold`);
  } else if (targetStatus === "pending") {
    showToast(`${t.email} reverted to pending`);
  }

  closeModal();
  renderAll();
});

/* =====================================================
   TOAST
===================================================== */
let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

/* =====================================================
   INIT
===================================================== */
renderAll();
