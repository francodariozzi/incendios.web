const STORAGE_KEY = "punilla-alerta-registros";

const reportForm = document.querySelector("#report-form");
const recordsList = document.querySelector("#records-list");
const formMessage = document.querySelector("#form-message");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

function readRecords() {
  try {
    const records = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(records) ? records : [];
  } catch (error) {
    console.error("No se pudieron leer los registros guardados.", error);
    return [];
  }
}

function statusClass(status) {
  if (status === "Activo") return "status-active";
  if (status === "Controlado" || status === "Finalizado") return "status-done";
  return "status-tracking";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character]);
}

function renderRecords() {
  const records = readRecords();
  if (records.length === 0) {
    recordsList.innerHTML = `
      <div class="empty-state">
        <span aria-hidden="true">▤</span>
        <strong>Todavía no hay novedades cargadas</strong>
        <span>Usá el formulario para registrar un incendio, zona o localidad.</span>
      </div>`;
    return;
  }

  recordsList.innerHTML = records.slice(0, 10).map((record) => `
    <article class="record-row">
      <span class="record-title">${escapeHtml(record.type)}</span>
      <span class="record-place">${escapeHtml(record.locality)} · ${escapeHtml(record.zone)}</span>
      <span class="status ${statusClass(record.status)}">${escapeHtml(record.status)}</span>
      <time class="record-date" datetime="${escapeHtml(record.createdAt)}">${new Date(record.createdAt).toLocaleString("es-AR", {
        dateStyle: "short",
        timeStyle: "short",
      })}</time>
    </article>`).join("");
}

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent = "";

  const formData = new FormData(reportForm);
  const record = {
    type: formData.get("type"),
    locality: String(formData.get("locality")).trim(),
    zone: String(formData.get("zone")).trim(),
    status: formData.get("status"),
    details: String(formData.get("details")).trim(),
    createdAt: new Date().toISOString(),
  };

  if (!record.locality || !record.zone) {
    formMessage.textContent = "Completá la localidad y la zona para guardar el registro.";
    return;
  }

  try {
    const records = readRecords();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...records]));
    reportForm.reset();
    renderRecords();
  } catch (error) {
    console.error("No se pudo guardar el registro.", error);
    formMessage.textContent = "No se pudo guardar. Revisá el almacenamiento disponible en este navegador.";
  }
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  mainNav.classList.toggle("is-open", !isExpanded);
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("is-open");
  }
});

renderRecords();
