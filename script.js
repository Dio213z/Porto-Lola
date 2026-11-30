document.addEventListener("DOMContentLoaded", () => {
    const language = document.getElementById("language");
    const translate = (id, en) => language.value === "en" ? en : id;
    const labels = document.querySelectorAll("[data-en]");
    labels.forEach(label => label.dataset.id = label.textContent);
    const projects = [
        { id: "calculator", icon: "±", title: ["Kalkulator", "Calculator"], desc: ["Hitung operasi matematika dasar.", "Perform basic calculations."] },
        { id: "schedule", icon: "▦", title: ["Jadwal Belajar", "Study Schedule"], desc: ["Lihat contoh jadwal belajar.", "View a sample study schedule."] },
        { id: "todo", icon: "✓", title: ["Daftar Tugas", "To-Do List"], desc: ["Tambah dan hapus tugas.", "Add and remove tasks."] }
    ];

    // Render Skills
    const skillsContainer = document.getElementById("skills-container");
    ["HTML", "CSS", "JavaScript"].forEach(skill => {
        const badge = document.createElement("span");
        badge.className = "skill-badge";
        badge.innerText = skill;
        skillsContainer.appendChild(badge);
    });

    const projectsContainer = document.getElementById("projects-container");
    function applyLanguage() {
        document.documentElement.lang = language.value;
        document.title = translate("Portofolio", "Portfolio") + " | Lola Nadira Syafah";
        document.getElementById("theme-toggle").setAttribute("aria-label", translate("Ganti tema", "Switch theme"));
        labels.forEach(label => label.textContent = label.dataset[language.value]);
        projectsContainer.replaceChildren();
        projects.forEach(proj => {
            const card = document.createElement("div");
            card.className = "project-card";
            card.innerHTML = `
                <i aria-hidden="true">${proj.icon}</i>
                <h4>${translate(...proj.title)}</h4>
                <p>${translate(...proj.desc)}</p>
            `;
            card.addEventListener("click", () => openModalApp(proj.id, translate(...proj.title)));
            projectsContainer.appendChild(card);
        });
    }
    language.addEventListener("change", applyLanguage);
    applyLanguage();

    // 2. SISTEM DARK / LIGHT MODE TOGGLE
    const themeToggle = document.getElementById("theme-toggle");
    themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        if (currentTheme === "dark") {
            document.documentElement.removeAttribute("data-theme");
            themeToggle.innerHTML = '☾';
        } else {
            document.documentElement.setAttribute("data-theme", "dark");
            themeToggle.innerHTML = '☀';
        }
    });

    // 3. SYSTEM INTERAKTIF MODAL POP-UP
    const modal = document.getElementById("app-modal");
    const closeModal = document.getElementById("close-modal");
    
    closeModal.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
    });

    function openModalApp(appId, appTitle) {
        document.getElementById("modal-title").innerText = appTitle;
        const body = document.getElementById("modal-body");
        body.innerHTML = ""; // Bersihkan isi modal sebelumnya
        modal.style.display = "flex";

        // Router Aplikasi Mini
        if (appId === "calculator") {
            initCalculator(body);
        } else if (appId === "schedule") {
            initSchedule(body);
        } else if (appId === "todo") {
            initToDoList(body);
        }
    }

    // ==========================================
    // LOGIKA APLIKASI MINI DI DALAM MODAL
    // ==========================================

    // A. SISTEM LOGIKA KALKULATOR
    function initCalculator(container) {
        container.innerHTML = `
            <input type="text" class="calc-screen" id="calc-display" readonly value="0">
            <div class="calc-buttons">
                <button class="calc-btn op" value="C">C</button>
                <button class="calc-btn op" value="Back">⌫</button>
                <button class="calc-btn op" value="/">/</button>
                <button class="calc-btn op" value="*">*</button>
                <button class="calc-btn" value="7">7</button><button class="calc-btn" value="8">8</button><button class="calc-btn" value="9">9</button>
                <button class="calc-btn op" value="-">-</button>
                <button class="calc-btn" value="4">4</button><button class="calc-btn" value="5">5</button><button class="calc-btn" value="6">6</button>
                <button class="calc-btn op" value="+">+</button>
                <button class="calc-btn" value="1">1</button><button class="calc-btn" value="2">2</button><button class="calc-btn" value="3">3</button>
                <button class="calc-btn op" style="grid-row: span 2; height:100%" value="=">=</button>
                <button class="calc-btn" style="grid-column: span 2;" value="0">0</button><button class="calc-btn" value=".">.</button>
            </div>
        `;
        const display = document.getElementById("calc-display");
        let currentInput = "";

        container.querySelectorAll(".calc-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const val = btn.value;
                if (val === "C") {
                    currentInput = "";
                    display.value = "0";
                } else if (val === "Back") {
                    currentInput = currentInput.slice(0, -1);
                    display.value = currentInput || "0";
                } else if (val === "=") {
                    try {
                        currentInput = String(new Function(`return ${currentInput}`)());
                        display.value = currentInput;
                    } catch {
                        display.value = "Error";
                        currentInput = "";
                    }
                } else {
                    if (display.value === "0" && !isNaN(val)) currentInput = "";
                    currentInput += val;
                    display.value = currentInput;
                }
            });
        });
    }

    // B. SISTEM RENDER JADWAL BELAJAR
    function initSchedule(container) {
        let tableHTML = `
            <table class="schedule-table">
                <thead>
                    <tr><th>${translate("Hari","Day")}</th><th>${translate("Mata Pelajaran","Subject")}</th></tr>
                </thead>
                <tbody>
        `;
        [{day: translate("Senin","Monday"), subjects: ["HTML"]}, {day: translate("Rabu","Wednesday"), subjects: ["CSS"]}, {day: translate("Jumat","Friday"), subjects: ["JavaScript"]}].forEach(item => {
            tableHTML += `<tr><td><strong>${item.day}</strong></td><td>${item.subjects.join(", ")}</td></tr>`;
        });
        tableHTML += `</tbody></table>`;
        container.innerHTML = tableHTML;
    }

    // C. SISTEM LOGIKA TO-DO LIST (TAMBAH / HAPUS TUGAS)
    function initToDoList(container) {
        container.innerHTML = `
            <div class="todo-input-group">
                <input type="text" id="todo-in" placeholder="${translate("Tambah tugas baru...", "Add a new task...")}">
                <button id="todo-add">${translate("Tambah","Add")}</button>
            </div>
            <ul class="todo-list" id="todo-ul"></ul>
        `;
        const input = document.getElementById("todo-in");
        const addBtn = document.getElementById("todo-add");
        const ul = document.getElementById("todo-ul");

        addBtn.addEventListener("click", () => {
            if (input.value.trim() === "") return;
            const li = document.createElement("li");
            li.className = "todo-item";
            li.innerHTML = `
                <span></span>
                <button class="del-task">${translate("Hapus","Delete")}</button>
            `;
            li.querySelector("span").textContent = input.value;
            li.querySelector(".del-task").addEventListener("click", () => li.remove());
            ul.appendChild(li);
            input.value = "";
        });
    }
});