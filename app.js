(function initApp() {
  const form = document.getElementById("question-form");
  const container = document.getElementById("questions-container");
  const countBadge = document.getElementById("question-count");
  const exportBtn = document.getElementById("export-btn");
  const statusEl = document.getElementById("status");
  const usernameInput = document.getElementById("username");

  const questions = Array.isArray(window.QUESTIONS) ? window.QUESTIONS : [];

  renderQuestions(questions);

  exportBtn.addEventListener("click", () => {
    const username = sanitizeFileName(usernameInput.value.trim());

    if (!username) {
      setStatus("Add meg a neved az exporthoz.", "warn");
      usernameInput.focus();
      return;
    }

    const rows = questions.map((question, index) => {
      const selected = form.querySelector(`input[name=\"q-${index}\"]:checked`);
      return [String(index + 1), question, selected ? selected.value : "Nincs valasz"];
    });

    try {
      exportToPdf(username, rows);
      setStatus(`Sikeres export: ${username}.pdf`, "ok");
    } catch (error) {
      console.error(error);
      setStatus("A PDF export sikertelen lett.", "warn");
    }
  });

  function renderQuestions(items) {
    container.innerHTML = "";

    if (!items.length) {
      container.innerHTML = "<p>Nincs megjelenitheto kerdes.</p>";
      countBadge.textContent = "0 kerdes";
      return;
    }

    const fragment = document.createDocumentFragment();

    items.forEach((question, index) => {
      const card = document.createElement("article");
      card.className = "question-card";

      const title = document.createElement("p");
      title.className = "question-title";
      title.textContent = `${index + 1}. ${question}`;

      const group = document.createElement("div");
      group.className = "radio-group";

      group.appendChild(createRadio(index, "IGAZ", "IGAZ"));
      group.appendChild(createRadio(index, "NEM IGAZ", "NEM IGAZ"));

      card.appendChild(title);
      card.appendChild(group);
      fragment.appendChild(card);
    });

    container.appendChild(fragment);
    countBadge.textContent = `${items.length} kerdes`;
  }

  function createRadio(index, value, labelText) {
    const label = document.createElement("label");
    label.className = "radio-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = `q-${index}`;
    radio.value = value;

    label.appendChild(radio);
    label.append(document.createTextNode(labelText));
    return label;
  }

  function exportToPdf(username, rows) {
    const doc = new window.jspdf.jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Eldontendo kerdessor", 14, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Felhasznalonev: ${username}`, 14, 26);
    doc.text(`Datum: ${new Date().toLocaleDateString("hu-HU")}`, 14, 32);

    doc.autoTable({
      startY: 38,
      head: [["#", "Kerdes", "Valasz"]],
      body: rows,
      styles: {
        font: "helvetica",
        fontSize: 10,
        cellPadding: 2.4,
        overflow: "linebreak"
      },
      headStyles: {
        fillColor: [17, 94, 89],
        textColor: [255, 255, 255]
      },
      columnStyles: {
        0: { cellWidth: 12 },
        1: { cellWidth: 130 },
        2: { cellWidth: 38 }
      },
      margin: { left: 14, right: 14 }
    });

    doc.save(`${username}.pdf`);
  }

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.classList.remove("ok", "warn");
    if (type) {
      statusEl.classList.add(type);
    }
  }

  function sanitizeFileName(name) {
    return name
      .replace(/[<>:\"/\\|?*]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
})();
