/* =====================================================
   Shared modal for Upload Slips + Issued Tickets pages.

   Buttons carry data-* attributes with that row's ticket
   info (rendered server-side by Django):
     [data-view]  -> read-only slip preview, no action
     [data-act]   -> preview + Confirm/Cancel that submits
                     a real POST to update_ticket_status

   Each page sets two globals in its {% block extra_js %}:
     window.STATUS_UPDATE_URL_TEMPLATE  (upload_slips.html only)
     window.NEXT_URL                    (both pages)

   Issued Tickets page doesn't define STATUS_UPDATE_URL_TEMPLATE,
   so we fall back to building the URL by hand — same pattern,
   just without needing the placeholder trick.
===================================================== */

const overlay          = document.getElementById("modalOverlay");
const modalClose       = document.getElementById("modalClose");
const modalImage       = document.getElementById("modalImage");
const modalSlipLink    = document.getElementById("modalSlipLink");
const modalEmail       = document.getElementById("modalEmail");
const modalName        = document.getElementById("modalName");
const modalId          = document.getElementById("modalId");
const modalDate        = document.getElementById("modalDate");
const modalStatusBadge = document.getElementById("modalStatusBadge");
const modalCodeRow     = document.getElementById("modalCodeRow");
const modalCodeInline  = document.getElementById("modalCodeInline");
const actionQuestion   = document.getElementById("actionQuestion");
const confirmBtn       = document.getElementById("confirmBtn");
const cancelBtn        = document.getElementById("cancelBtn");

let pendingTicketId = null;
let pendingTargetStatus = null;

function getCsrfToken(){
  const el = document.querySelector('input[name="csrfmiddlewaretoken"]');
  return el ? el.value : "";
}

function buildStatusUrl(ticketId){
  if (window.STATUS_UPDATE_URL_TEMPLATE){
    return window.STATUS_UPDATE_URL_TEMPLATE.replace("999999", ticketId);
  }
  // fallback if a page didn't set the template explicitly
  return `/admin-panel/tickets/${ticketId}/status/`;
}

function openModal(trigger){
  const d = trigger.dataset;

  modalImage.src = d.slip;
  modalImage.alt = `Payment slip from ${d.email}`;
  modalSlipLink.href = d.slip;
  modalEmail.textContent = d.email;
  modalName.textContent = d.name || "—";
  modalId.textContent = `#${d.id}`;
  modalDate.textContent = d.date;

  modalStatusBadge.textContent = d.statusLabel || d.status;
  modalStatusBadge.className = `modal-status-badge status-${d.status}`;

  if (d.code){
    modalCodeRow.hidden = false;
    modalCodeInline.textContent = d.code;
  } else {
    modalCodeRow.hidden = true;
  }

  const targetStatus = "act" in d ? d.target : null;
  pendingTicketId = d.id;
  pendingTargetStatus = targetStatus;

  if (targetStatus){
    const targetLabel = targetStatus.charAt(0).toUpperCase() + targetStatus.slice(1);
    const extra = (targetStatus === "confirmed" && !d.code)
      ? " and email a new ticket code to the buyer"
      : "";
    actionQuestion.hidden = false;
    actionQuestion.innerHTML = `Mark this submission as <strong>${targetLabel}</strong>${extra}?`;
    confirmBtn.hidden = false;
    cancelBtn.textContent = "Cancel";
  } else {
    actionQuestion.hidden = true;
    actionQuestion.innerHTML = "";
    confirmBtn.hidden = true;
    cancelBtn.textContent = "Close";
  }

  overlay.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal(){
  overlay.hidden = true;
  document.body.style.overflow = "";
  pendingTicketId = null;
  pendingTargetStatus = null;
}

document.querySelectorAll("[data-view], [data-act]").forEach(el => {
  el.addEventListener("click", () => openModal(el));
});

modalClose.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) closeModal(); });

confirmBtn.addEventListener("click", () => {
  if (!pendingTicketId || !pendingTargetStatus) return;

  const form = document.createElement("form");
  form.method = "POST";
  form.action = buildStatusUrl(pendingTicketId);
  form.style.display = "none";

  const csrfInput = document.createElement("input");
  csrfInput.type = "hidden";
  csrfInput.name = "csrfmiddlewaretoken";
  csrfInput.value = getCsrfToken();
  form.appendChild(csrfInput);

  const statusInput = document.createElement("input");
  statusInput.type = "hidden";
  statusInput.name = "status";
  statusInput.value = pendingTargetStatus;
  form.appendChild(statusInput);

  const nextInput = document.createElement("input");
  nextInput.type = "hidden";
  nextInput.name = "next";
  nextInput.value = window.NEXT_URL || "";
  form.appendChild(nextInput);

  document.body.appendChild(form);
  form.submit();
});

/* auto-dismiss Django messages after a few seconds */
document.querySelectorAll(".server-message").forEach(el => {
  setTimeout(() => {
    el.style.transition = "opacity 0.4s ease";
    el.style.opacity = "0";
  }, 4000);
});
