/* ui.js — small helpers: DOM, tables, forms, modal, toast. */
(function () {
  const UI = {
    el(tag, attrs = {}, ...children) {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") node.className = v;
        else if (k === "html") node.innerHTML = v; // trusted templates only
        else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
        else if (v !== undefined && v !== null) node.setAttribute(k, v);
      }
      for (const c of children.flat()) {
        if (c === null || c === undefined) continue;
        node.append(c.nodeType ? c : document.createTextNode(c));
      }
      return node;
    },

    toast(msg, isError) {
      const root = document.getElementById("toastRoot");
      const t = UI.el("div", { class: "toast" + (isError ? " error" : ""), role: "status" }, msg);
      root.append(t);
      setTimeout(() => t.remove(), 3200);
    },

    /* Generic module view: search + add button + table from config */
    renderCRUD(container, cfg) {
      const rows = () => DB[cfg.collection] || [];

      const head = UI.el("div", { class: "module-head" },
        UI.el("div", {},
          UI.el("h2", {}, cfg.title),
          UI.el("p", {}, cfg.description || "")),
        UI.el("button", { class: "btn btn-primary", onclick: () => openForm(null) },
          "Add " + cfg.itemName));

      const search = UI.el("input", {
        class: "search", type: "search", placeholder: "Search " + cfg.itemName + "s…",
        "aria-label": "Search " + cfg.title,
        oninput: () => draw(),
      });
      const toolbar = UI.el("div", { class: "toolbar" }, search);
      const tableWrap = UI.el("div", { class: "table-wrap" });
      container.append(head, toolbar, tableWrap);

      function draw() {
        const q = search.value.trim().toLowerCase();
        const list = rows().filter(r =>
          !q || cfg.columns.some(c => String(r[c.key] ?? "").toLowerCase().includes(q)));
        tableWrap.innerHTML = "";
        if (!list.length) {
          tableWrap.append(UI.el("p", { class: "empty" }, "No " + cfg.itemName + "s yet. Use the Add button to create the first one."));
          return;
        }
        const thead = UI.el("thead", {},
          UI.el("tr", {},
            cfg.columns.map(c => UI.el("th", { scope: "col" }, c.label)),
            UI.el("th", { scope: "col" }, "Actions")));
        const tbody = UI.el("tbody");
        for (const row of list) {
          const tr = UI.el("tr", {},
            cfg.columns.map(c => UI.el("td", {}, cfg.format ? cfg.format(row, c.key) : (row[c.key] ?? "—"))),
            UI.el("td", { class: "actions" },
              UI.el("button", { class: "icon-btn", "aria-label": "Edit", onclick: () => openForm(row) },
                UI.el("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": "true", fill: "currentColor" }, UI.el("path", { d: "M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" }))),
              UI.el("button", { class: "icon-btn", "aria-label": "Delete", onclick: () => confirmDelete(row) },
                UI.el("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": "true", fill: "currentColor" }, UI.el("path", { d: "M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" })))));
          tbody.append(tr);
        }
        tableWrap.append(UI.el("table", {}, thead, tbody));
      }

      function confirmDelete(row) {
        UI.confirm("Delete this " + cfg.itemName + "? This cannot be undone.", () => {
          DB[cfg.collection] = rows().filter(r => r !== row);
          Store.save(DB);
          UI.toast(cfg.itemName + " deleted");
          draw();
          App.refreshNavCounts?.();
        });
      }

      function openForm(row) {
        UI.formModal({
          title: (row ? "Edit " : "Add ") + cfg.itemName,
          fields: cfg.fields,
          values: row || {},
          onSubmit(values) {
            if (row) Object.assign(row, values);
            else {
              values.id = cfg.collection.slice(0, 2) + "-" + Date.now();
              rows().push(values);
            }
            Store.save(DB);
            UI.toast(cfg.itemName + " saved");
            draw();
            App.refreshNavCounts?.();
          },
        });
      }

      draw();
    },

    /* Modal with a validated form. fields: [{key,label,type,options,required}] */
    formModal({ title, fields, values, onSubmit }) {
      const overlay = UI.el("div", { class: "overlay" });
      const modal = UI.el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-label": title });
      const form = UI.el("form", {});

      fields.forEach(f => {
        const wrap = UI.el("div", { class: "field" });
        const id = "fld-" + f.key;
        let input;
        if (f.type === "select") {
          input = UI.el("select", { id, name: f.key });
          (f.options || []).forEach(o => {
            const opt = UI.el("option", { value: o }, o);
            if (String(values[f.key] ?? "") === o) opt.selected = true;
            input.append(opt);
          });
        } else if (f.type === "textarea") {
          input = UI.el("textarea", { id, name: f.key, rows: "3" }, values[f.key] ?? "");
        } else {
          input = UI.el("input", { id, name: f.key, type: f.type || "text", value: values[f.key] ?? "" });
        }
        if (f.required) input.required = true;
        wrap.append(UI.el("label", { for: id }, f.label), input,
          UI.el("span", { class: "err" }, "This field is required."));
        form.append(wrap);
      });

      form.append(UI.el("div", { class: "modal-actions" },
        UI.el("button", { class: "btn", type: "button", onclick: close }, "Cancel"),
        UI.el("button", { class: "btn btn-primary", type: "submit" }, "Save")));

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        let valid = true;
        const values = {};
        fields.forEach(f => {
          const input = form.elements[f.key];
          values[f.key] = input.value.trim();
          if (f.required && !values[f.key]) {
            valid = false;
            input.closest(".field").classList.add("invalid");
          }
        });
        if (!valid) return;
        close();
        onSubmit(values);
      });

      function close() { overlay.remove(); }
      overlay.append(modal);
      overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
      document.body.addEventListener("keydown", function esc(e) {
        if (e.key === "Escape") { close(); document.body.removeEventListener("keydown", esc); }
      });
      modal.append(UI.el("h2", {}, title), form);
      document.getElementById("modalRoot").append(overlay);
      const first = modal.querySelector("input, select, textarea");
      if (first) first.focus();
    },

    confirm(message, onYes) {
      const overlay = UI.el("div", { class: "overlay" });
      const modal = UI.el("div", { class: "modal", role: "alertdialog", "aria-modal": "true", "aria-label": "Confirm" },
        UI.el("h2", {}, "Please confirm"),
        UI.el("p", {}, message),
        UI.el("div", { class: "modal-actions" },
          UI.el("button", { class: "btn", onclick: close }, "Cancel"),
          UI.el("button", { class: "btn btn-danger", onclick: () => { close(); onYes(); } }, "Delete")));
      function close() { overlay.remove(); }
      overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
      overlay.append(modal);
      document.getElementById("modalRoot").append(overlay);
      modal.querySelector(".btn-danger").focus();
    },
  };

  window.UI = UI;
})();