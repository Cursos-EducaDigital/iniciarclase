/* =====================================================
   EDUCA DIGITAL — INICIAR CLASE
   Configura estos dos valores antes de publicar.
===================================================== */

const GITHUB_OWNER = "TU_USUARIO_DE_GITHUB";
const GITHUB_REPO = "iniciarclase";
const GITHUB_BRANCH = "main";
const REDIRECT_FILE = "redirect.json";

const DEFAULT_JITSI_URL = "";

/* Comprueba que el destino sea una URL válida de meet.jit.si. */
function isValidJitsiUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "meet.jit.si" &&
      url.pathname.length > 1;
  } catch {
    return false;
  }
}

/* Página pública: obtiene el enlace configurado y prepara el botón. */
async function initializeAccessPage() {
  const button = document.getElementById("enterButton");
  const message = document.getElementById("accessMessage");
  if (!button || !message) return;

  try {
    const response = await fetch(`${REDIRECT_FILE}?v=${Date.now()}`, {
      cache: "no-store"
    });

    if (!response.ok) throw new Error("No se pudo consultar el enlace.");

    const config = await response.json();
    const target = typeof config.url === "string" ? config.url.trim() : "";

    if (!isValidJitsiUrl(target)) {
      throw new Error("Todavía no hay una sala válida configurada.");
    }

    button.href = target;
    button.target = "_blank";
    button.rel = "noopener noreferrer";
    button.textContent = "INGRESAR";
    button.classList.remove("is-loading", "is-disabled");
    button.removeAttribute("aria-disabled");
    message.textContent = "Tu aula virtual está lista. Pulsa INGRESAR para unirte.";
  } catch (error) {
    button.removeAttribute("href");
    button.textContent = "NO DISPONIBLE";
    button.classList.remove("is-loading");
    button.classList.add("is-disabled");
    button.setAttribute("aria-disabled", "true");
    message.textContent = "El acceso todavía no está configurado. Inténtalo nuevamente más tarde.";
  }
}

/* Panel: actualiza redirect.json directamente mediante GitHub Contents API. */
function initializeAdminPage() {
  const form = document.getElementById("adminForm");
  if (!form) return;

  const urlInput = document.getElementById("roomUrl");
  const tokenInput = document.getElementById("githubToken");
  const saveButton = document.getElementById("saveButton");
  const status = document.getElementById("adminStatus");

  function showStatus(text, type = "") {
    status.textContent = text;
    status.className = `admin-status ${type}`.trim();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const targetUrl = urlInput.value.trim();
    const token = tokenInput.value.trim();

    if (!isValidJitsiUrl(targetUrl)) {
      showStatus("Introduce un enlace HTTPS válido de meet.jit.si.", "is-error");
      return;
    }

    if (!GITHUB_OWNER || GITHUB_OWNER === "TU_USUARIO_DE_GITHUB") {
      showStatus("Primero configura GITHUB_OWNER en el archivo js.js.", "is-error");
      return;
    }

    if (!token) {
      showStatus("Introduce tu token de GitHub.", "is-error");
      return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "GUARDANDO...";
    showStatus("Conectando con GitHub...");

    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_REPO)}/contents/${REDIRECT_FILE}`;

    try {
      /* GitHub exige el SHA actual para actualizar un archivo existente. */
      const currentResponse = await fetch(`${apiUrl}?ref=${encodeURIComponent(GITHUB_BRANCH)}`, {
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28"
        },
        cache: "no-store"
      });

      let sha;
      if (currentResponse.ok) {
        const currentFile = await currentResponse.json();
        sha = currentFile.sha;
      } else if (currentResponse.status !== 404) {
        const detail = await currentResponse.json().catch(() => ({}));
        throw new Error(detail.message || "No se pudo consultar redirect.json.");
      }

      const contentText = JSON.stringify({
        url: targetUrl,
        updatedAt: new Date().toISOString()
      }, null, 2);

      const contentBase64 = btoa(unescape(encodeURIComponent(contentText)));

      const body = {
        message: "Actualizar enlace de acceso a clase",
        content: contentBase64,
        branch: GITHUB_BRANCH
      };
      if (sha) body.sha = sha;

      const updateResponse = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const result = await updateResponse.json().catch(() => ({}));
      if (!updateResponse.ok) {
        throw new Error(result.message || "GitHub no pudo guardar el cambio.");
      }

      showStatus("¡Enlace actualizado! GitHub Pages puede tardar unos minutos en publicar el cambio.", "is-success");
      tokenInput.value = "";
    } catch (error) {
      showStatus(error.message || "Ocurrió un error al guardar.", "is-error");
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = "GUARDAR CAMBIOS";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initializeAccessPage();
  initializeAdminPage();
});
