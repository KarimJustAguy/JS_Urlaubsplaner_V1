const addBtn = document.getElementById('add-trip-btn');
const sidebar = document.getElementById('sidebar');
const mainDisplay = document.getElementById('main-display');

// --- 1. DATEN & SPEICHERUNG ---
let reiseziele = JSON.parse(localStorage.getItem('reiseDaten')) || {};

function speichereDaten() {
    localStorage.setItem('reiseDaten', JSON.stringify(reiseziele));
}

// --- 2. SIDEBAR LOGIK ---
function logikSidebar() {
    sidebar.innerHTML = "";
    Object.keys(reiseziele).forEach(land => erstelleSidebarButton(land));
}

function erstelleSidebarButton(land) {
    const btn = document.createElement('button');
    btn.textContent = land;
    btn.className = 'sidebar-btn';
    btn.onclick = () => logikHauptbereich(land);
    sidebar.appendChild(btn);
}

addBtn.addEventListener('click', function () {
    const land = prompt("Welches Reiseziel möchtest du hinzufügen?");
    if (land && !reiseziele[land]) {
        reiseziele[land] = { notizen: "", ausgaben: [], packliste: [] };
        speichereDaten();
        logikSidebar();
        logikHauptbereich(land);
    }
});

// --- 3. HAUPTBEREICH LOGIK ---
function logikHauptbereich(landName) {
    mainDisplay.innerHTML = `
        <h1>${landName}</h1>
        <button class="app-button" id="edit-note-btn" style="background-color: darkgrey;">Reiseziel bearbeiten</button>
        <button class="app-button" id="delete-notes-btn" style="background-color: red;">Reiseziel löschen</button>
        <hr>
        
        <div class="section">
            <h3>Notizen</h3>
            <textarea id="notizen-input" style="width: 100%; height: 100px;">${reiseziele[landName].notizen}</textarea>
            <button class="app-button" id="save-notes-btn">Speichern</button>
        </div>

        <div class="section">
            <h3>Ausgaben (Summe: <span id="summe-wert">0.00 €</span>)</h3>
            <table>
                <thead>
                    <tr><th>Name</th><th>Betrag</th><th>Aktionen</th></tr>
                </thead>
                <tbody id="ausgaben-body"></tbody>
            </table>
            <button class="app-button" id="add-cost-btn" style="background-color: dodgerblue;">+ Ausgabe hinzufügen</button>
        </div>

        <dialog id="ausgaben-modal">
            <form method="dialog">
                <h2 id="modal-titel">Ausgabe</h2>
                <input type="text" id="modal-name" placeholder="Bezeichnung">
                <input type="number" id="modal-betrag" placeholder="Betrag">
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button type="button" id="modal-cancel" style="background-color: lightgrey;">Abbrechen</button>
                    <button type="button" id="modal-submit" style="background-color: dodgerblue; color: white;">Speichern</button>
                </div>
            </form>
        </dialog>
        
        <div class="section">
            <h3>Packliste</h3>
            <input type="text" id="packliste-input" placeholder="Neuer Gegenstand">
            <button class="app-button" id="add-packliste-btn" style="background-color: dodgerblue;">Hinzufügen</button>
            <ul id="packliste-anzeige" style="list-style: none; padding: 0; margin-top: 15px;"></ul>
        </div>
    `;

    // --- ELEMENTE GREIFEN ---
    const modal = document.getElementById('ausgaben-modal');
    const submitBtn = document.getElementById('modal-submit');

    // --- ALLGEMEINE BUTTONS ---
    document.getElementById('delete-notes-btn').onclick = () => {
        if (confirm(`${landName} wirklich löschen?`)) {
            delete reiseziele[landName];
            speichereDaten();
            location.reload();
        }
    };

    document.getElementById('edit-note-btn').onclick = () => {
        let neuerName = prompt("Neuer Name:", landName);
        if (neuerName && neuerName !== landName) {
            reiseziele[neuerName] = reiseziele[landName];
            delete reiseziele[landName];
            speichereDaten();
            location.reload();
        }
    };

    document.getElementById('save-notes-btn').onclick = () => {
        reiseziele[landName].notizen = document.getElementById('notizen-input').value;
        speichereDaten();
        alert("Gespeichert!");
    };

    // --- AUSGABEN FUNKTIONEN ---
    const renderAusgaben = () => {
        const tbody = document.getElementById('ausgaben-body');
        const summeAnzeige = document.getElementById('summe-wert');
        const ausgaben = reiseziele[landName].ausgaben;
        tbody.innerHTML = "";
        let gesamt = 0;

        ausgaben.forEach((posten, index) => {
            const betragZahl = parseFloat(posten.betrag || 0);
            gesamt += betragZahl;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${posten.name}</td>
                <td>${betragZahl.toFixed(2)} €</td>
                <td>
                    <button class="app-button" style="background-color: darkgrey;" id="edit-ausgabe-${index}">Bearbeiten</button>
                    <button class="app-button" style="background-color: red;" id="del-ausgabe-${index}">Löschen</button>
                </td>`;
            tbody.appendChild(tr);

            document.getElementById(`del-ausgabe-${index}`).onclick = () => {
                reiseziele[landName].ausgaben.splice(index, 1);
                speichereDaten();
                renderAusgaben();
            };

            document.getElementById(`edit-ausgabe-${index}`).onclick = () => {
                document.getElementById('modal-name').value = posten.name;
                document.getElementById('modal-betrag').value = posten.betrag;
                submitBtn.textContent = "Aktualisieren";
                modal.showModal();

                submitBtn.onclick = () => {
                    const n = document.getElementById('modal-name').value;
                    const b = document.getElementById('modal-betrag').value;
                    if (n && b) {
                        reiseziele[landName].ausgaben[index] = { name: n, betrag: b };
                        speichereDaten();
                        renderAusgaben();
                        modal.close();
                    }
                };
            };
        });
        summeAnzeige.textContent = gesamt.toFixed(2) + " €";
    };

    document.getElementById('add-cost-btn').onclick = () => {
        submitBtn.textContent = "Hinzufügen";
        document.getElementById('modal-name').value = "";
        document.getElementById('modal-betrag').value = "";
        modal.showModal();

        submitBtn.onclick = () => {
            const n = document.getElementById('modal-name').value;
            const b = document.getElementById('modal-betrag').value;
            if (n && b) {
                reiseziele[landName].ausgaben.push({ name: n, betrag: b });
                speichereDaten();
                renderAusgaben();
                modal.close();
            }
        };
    };

    document.getElementById('modal-cancel').onclick = () => modal.close();

    // --- PACKLISTE FUNKTIONEN ---
    const renderPackliste = () => {
        const liste = document.getElementById('packliste-anzeige');
        const daten = reiseziele[landName].packliste;
        liste.innerHTML = "";

        daten.forEach((item, index) => {
            const li = document.createElement('li');
            li.style.display = "flex";
            li.style.alignItems = "center";
            li.style.marginBottom = "5px";

            // Kompatibilität prüfen (Objekt oder String)
            let obj = typeof item === 'object' ? item : { name: item, erledigt: false };
            reiseziele[landName].packliste[index] = obj;

            li.innerHTML = `
                <input type="checkbox" ${obj.erledigt ? 'checked' : ''} id="check-${index}">
                <span style="text-decoration: ${obj.erledigt ? 'line-through' : 'none'}; flex-grow: 1; margin: 0 10px;">
                    ${obj.name}
                </span>
                <button class="app-button" style="background-color: red;" id="del-pack-${index}">X</button>
            `;
            liste.appendChild(li);

            document.getElementById(`check-${index}`).onchange = (e) => {
                reiseziele[landName].packliste[index].erledigt = e.target.checked;
                speichereDaten();
                renderPackliste();
            };

            document.getElementById(`del-pack-${index}`).onclick = () => {
                reiseziele[landName].packliste.splice(index, 1);
                speichereDaten();
                renderPackliste();
            };
        });
    };

    document.getElementById('add-packliste-btn').onclick = () => {
        const input = document.getElementById('packliste-input');
        if (input.value.trim()) {
            reiseziele[landName].packliste.push({ name: input.value.trim(), erledigt: false });
            speichereDaten();
            input.value = "";
            renderPackliste();
        }
    };

    // Initialer Aufruf der Bereiche
    renderAusgaben();
    renderPackliste();
}

// Initialer Start der App
logikSidebar();