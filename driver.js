(() => {
  "use strict";
  const t = (es, fr, en, ar) => ({es,fr,en,ar}[window.lang] || es);
  window.bellaIsDriver = false;
  const originalCheck = window.bellaCheckAdminAccess;
  if (typeof originalCheck === "function") {
    window.bellaCheckAdminAccess = async function(user) {
      const allowed = await originalCheck(user);
      window.bellaIsDriver = false;
      if (user?.id && !window.bellaIsAdmin && !window.bellaIsCollaborator) {
        try {
          // RPC SECURITY DEFINER valida rol + acceso activo usando auth.uid().
          // Evita depender de lecturas RLS directas a perfiles/permisos.
          const active = await window.bellaDataRequest("/rpc/bella_rose_is_active_driver", {method:"POST", body:{}});
          window.bellaIsDriver = active === true;
        } catch (e) { console.warn("Zinrom driver access check:", e); }
      }
      return !!(allowed || window.bellaIsDriver);
    };
  }
  const originalSetUser = window.setBellaSessionUser;
  if (typeof originalSetUser === "function") {
    window.setBellaSessionUser = function(user) {
      originalSetUser(user);
      window.bellaIsDriver = false;
    };
  }
  function driverLabel(key) {
    const words = {
      title:["Panel del repartidor","Espace livreur","Driver panel","لوحة الموزع"],
      assigned:["Pedidos asignados","Commandes attribuées","Assigned orders","الطلبات المخصصة"],
      empty:["No tienes pedidos asignados.","Aucune commande ne vous est attribuée.","No orders are assigned to you.","لا توجد طلبات مخصصة لك."],
      customer:["Cliente","Client","Customer","العميل"],
      phone:["Teléfono","Téléphone","Phone","الهاتف"],
      address:["Dirección","Adresse","Address","العنوان"],
      items:["Artículos","Articles","Items","المنتجات"],
      delivered:["Confirmar entrega","Confirmer la livraison","Confirm delivery","تأكيد التسليم"],
      logout:["Cerrar sesión","Déconnexion","Sign out","تسجيل الخروج"],
      ready:["El pedido todavía no está listo para entrega.","La commande n'est pas encore prête.","This order is not ready for delivery yet.","الطلب غير جاهز للتسليم بعد."],
      confirm:["¿Confirmas que has entregado este pedido al cliente?","Confirmez-vous avoir remis cette commande au client ?","Confirm that you handed this order to the customer?","هل تؤكد أنك سلمت هذا الطلب إلى العميل؟"],
      done:["Entrega confirmada.","Livraison confirmée.","Delivery confirmed.","تم تأكيد التسليم."],
      loading:["Cargando pedidos…","Chargement des commandes…","Loading orders…","جارٍ تحميل الطلبات…"]
    };
    const index = ({es:0,fr:1,en:2,ar:3}[window.lang] ?? 0);
    return words[key][index];
  }
  function ensureDriverPanel() {
    let panel = document.getElementById("zinromDriverOverlay");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "zinromDriverOverlay";
      panel.dir = window.lang === "ar" ? "rtl" : "ltr";
      panel.style.cssText = "display:none;position:fixed;inset:0;z-index:10030;overflow:auto;background:#f8f5f1;color:#292323;padding:20px;box-sizing:border-box";
      document.body.appendChild(panel);
    }
    return panel;
  }
  window.closeDriverPanel = function() {
    const panel = document.getElementById("zinromDriverOverlay");
    if (panel) panel.style.display = "none";
  };
  window.openDriverPanel = async function() {
    if (!window.bellaIsDriver || !window.bellaCurrentUser?.id) return;
    const panel = ensureDriverPanel();
    panel.style.display = "block";
    panel.dir = window.lang === "ar" ? "rtl" : "ltr";
    panel.innerHTML = '<main style="max-width:850px;margin:0 auto"><header style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><small style="letter-spacing:2px;color:#9a7956">ZINROM</small><h2 style="margin:6px 0">' + driverLabel("title") + '</h2></div><button type="button" class="admin-action" id="zinromDriverLogout">' + driverLabel("logout") + '</button></header><div id="zinromDriverOrders" aria-live="polite" style="margin-top:20px">' + driverLabel("loading") + '</div></main>';
    panel.querySelector("#zinromDriverLogout").addEventListener("click", () => window.bellaAuthSignOut?.());
    await window.loadZinromDriverOrders();
  };
  window.loadZinromDriverOrders = async function() {
    const host = document.getElementById("zinromDriverOrders");
    if (!host || !window.bellaIsDriver || !window.bellaCurrentUser?.id) return;
    try {
      const rows = await window.bellaDataRequest("/orders?select=*,order_items(*)&assigned_driver_id=eq." + encodeURIComponent(window.bellaCurrentUser.id) + "&order=created_at.desc");
      const orders = Array.isArray(rows) ? rows : [];
      host.innerHTML = '<h3>' + driverLabel("assigned") + ' (' + orders.length + ')</h3>';
      if (!orders.length) { host.insertAdjacentHTML("beforeend", "<p>" + driverLabel("empty") + "</p>"); return; }
      orders.forEach(order => {
        const card = document.createElement("article");
        card.style.cssText = "background:#fff;border:1px solid #e7ddd3;border-radius:14px;padding:16px;margin:12px 0;box-shadow:0 5px 18px #34251a0a";
        const p = document.createElement("p");
        p.textContent = driverLabel("customer") + ": " + (order.customer_name || "");
        card.appendChild(p);
        const phone = document.createElement("p");
        phone.textContent = driverLabel("phone") + ": " + (order.customer_phone || "");
        card.appendChild(phone);
        const address = document.createElement("p");
        address.textContent = driverLabel("address") + ": " + (order.delivery_address || "") + ", " + (order.city || "");
        card.appendChild(address);
        const items = document.createElement("p");
        items.textContent = driverLabel("items") + ": " + (order.order_items || []).map(x => (x.product_name || "") + " × " + Number(x.quantity || 0)).join(", ");
        card.appendChild(items);
        const status = document.createElement("p");
        status.textContent = order.status;
        status.style.fontWeight = "700";
        card.appendChild(status);
        if (["shipped","arrived"].includes(order.status)) {
          const button = document.createElement("button");
          button.type = "button"; button.className = "checkout"; button.textContent = driverLabel("delivered");
          button.addEventListener("click", () => window.confirmZinromDriverDelivery(order.id));
          card.appendChild(button);
        } else if (order.status === "delivered") {
          const done = document.createElement("strong"); done.textContent = "✓ " + driverLabel("delivered"); done.style.color = "#28784a"; card.appendChild(done);
        } else {
          const note = document.createElement("small"); note.textContent = driverLabel("ready"); card.appendChild(note);
        }
        host.appendChild(card);
      });
    } catch (error) { host.textContent = "No se pudieron cargar los pedidos: " + (error.message || String(error)); }
  };
  window.confirmZinromDriverDelivery = async function(orderId) {
    if (!window.bellaIsDriver) return;
    if (!window.confirm(driverLabel("confirm"))) return;
    try {
      await window.bellaDataRequest("/rpc/bella_rose_driver_update_delivery", {method:"POST",body:{p_order_id:orderId}});
      await window.loadZinromDriverOrders();
      if (window.showCartAddedToast) window.showCartAddedToast(driverLabel("done"));
    } catch (error) { window.alert("No se pudo confirmar la entrega: " + (error.message || String(error))); }
  };
  // El panel de repartidor pertenece exclusivamente a la sección "Tú".
  // La tienda, el catálogo, las categorías y la cesta permanecen normales.
  const originalOpenAccount = window.openAccount;
  if (typeof originalOpenAccount === "function") {
    window.openAccount = async function(...args) {
      const result = await originalOpenAccount.apply(this,args);
      if (window.bellaIsDriver && window.bellaCurrentUser?.id) {
        window.closeAccount?.();
        await window.openDriverPanel();
      }
      return result;
    };
  }
  // Al cerrar sesión, ocultar primero la capa fija para que nunca bloquee
  // la navegación aunque la petición de autenticación tarde o falle.
  const originalSignOut = window.bellaAuthSignOut;
  if (typeof originalSignOut === "function") {
    window.bellaAuthSignOut = async function(...args) {
      window.closeDriverPanel();
      return await originalSignOut.apply(this,args);
    };
  }
  let driverRows = [];
  async function loadAdminDrivers() {
    const rows = await window.bellaDataRequest("/rpc/bella_rose_admin_list_drivers",{method:"POST",body:{}});
    driverRows = Array.isArray(rows) ? rows : [];
  }
  async function openAdminDrivers() {
    if (!window.bellaIsAdmin) return;
    await loadAdminDrivers();
    const area = document.getElementById("adminContent");
    if (!document.getElementById("zinromDriverAdminStyles")) {
      const style = document.createElement("style");
      style.id = "zinromDriverAdminStyles";
      style.textContent = `
        #adminContent .zd-panel{background:var(--card-bg,#fff);border:1px solid rgba(154,121,86,.18);border-radius:16px;padding:18px;margin:14px 0 22px;box-shadow:0 8px 24px rgba(40,30,20,.045)}
        #adminContent .zd-intro{margin:5px 0 16px;color:var(--muted,#777);line-height:1.55;font-size:13px}
        #adminContent .zd-form{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}
        #adminContent .zd-field{flex:1 1 250px;min-width:0}
        #adminContent .zd-field label{display:block;font-size:12px;font-weight:650;margin:0 0 7px;color:var(--text,#38322d)}
        #adminContent .zd-field input{width:100%;min-height:44px;box-sizing:border-box;border:1px solid var(--border,#ded8d1);border-radius:10px;padding:10px 12px;background:var(--input-bg,#fff);color:var(--text,#292323);font:inherit}
        #adminContent .zd-submit{min-height:44px;border:0;border-radius:10px;padding:0 18px;background:#8b704f;color:#fff;font-weight:650;font-size:13px;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 3px 8px rgba(83,60,37,.14)}
        #adminContent .zd-submit:hover{background:#755b3d}
        #adminContent .zd-submit:disabled{opacity:.65;cursor:wait}
        #adminContent .zd-section-title{margin:20px 0 10px;font-size:15px;font-weight:700}
        @media(max-width:560px){#adminContent .zd-panel{padding:14px}#adminContent .zd-form{align-items:stretch;gap:10px}#adminContent .zd-field{flex-basis:100%}#adminContent .zd-submit{width:100%}}
      `;
      document.head.appendChild(style);
    }
    const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    const rows = driverRows.map(d => { const state = d.access_status || (d.is_active ? "active" : "disabled"); const label = state === "active" ? "Activo" : state === "paused" ? "Pausado" : "Desactivado"; const actions = state === "active" ? '<button class="admin-action" data-user="' + d.user_id + '" data-status="paused">Pausar</button> <button class="admin-action" data-user="' + d.user_id + '" data-status="disabled">Desactivar</button>' : state === "paused" ? '<button class="admin-action" data-user="' + d.user_id + '" data-status="active">Reanudar</button> <button class="admin-action" data-user="' + d.user_id + '" data-status="disabled">Desactivar</button>' : '<button class="admin-action" data-user="' + d.user_id + '" data-status="active">Reactivar</button>'; return '<tr><td>' + safe(d.display_name || "—") + '<br><small>' + safe(d.email || "") + '</small></td><td>' + label + '</td><td>' + actions + '</td></tr>'; }).join("");
    area.innerHTML =
      '<h3>Gestión de repartidores</h3>' +
      '<section class="zd-panel">' +
        '<p class="zd-intro">Añade el acceso de una persona que ya tenga una cuenta registrada en Zinrom. Solo podrá consultar los pedidos que le asignes.</p>' +
        '<form id="zinromDriverAdminForm" class="zd-form">' +
          '<div class="zd-field"><label for="zinromDriverEmail">Correo electrónico</label><input id="zinromDriverEmail" type="email" required autocomplete="email" placeholder="repartidor@correo.com"></div>' +
          '<button class="zd-submit" type="submit"><span aria-hidden="true">＋</span><span>Guardar acceso</span></button>' +
        '</form>' +
      '</section>' +
      '<h4 class="zd-section-title">Repartidores registrados</h4>' +
      (rows ? '<table class="admin-table"><thead><tr><th>Cuenta</th><th>Acceso</th><th>Acción</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="admin-note">Todavía no hay repartidores registrados.</p>');
    area.querySelector("#zinromDriverAdminForm").addEventListener("submit", async e => {
      e.preventDefault();
      const form = e.currentTarget;
      const button = form.querySelector("button[type=submit]");
      const email = area.querySelector("#zinromDriverEmail").value.trim();
      if (!email) return;
      button.disabled = true;
      button.querySelector("span:last-child").textContent = "Guardando…";
      try {
        await window.bellaDataRequest("/rpc/bella_rose_admin_set_driver",{method:"POST",body:{p_email:email,p_is_active:true}});
        await openAdminDrivers();
        window.showCartAddedToast?.("Acceso de repartidor guardado.");
      } catch (error) {
        button.disabled = false;
        button.querySelector("span:last-child").textContent = "Guardar acceso";
        alert("No se pudo guardar: " + (error.message || String(error)));
      }
    });
    area.querySelectorAll("button[data-user][data-status]").forEach(button => button.addEventListener("click", async () => {
      const action = button.dataset.status;
      const confirmation = action === "disabled" ? "¿Desactivar definitivamente el acceso de este repartidor? Se conservará su historial." : action === "paused" ? "¿Pausar temporalmente a este repartidor?" : "¿Reactivar el acceso de este repartidor?";
      if (!window.confirm(confirmation)) return;
      button.disabled = true;
      try {
        await window.bellaDataRequest("/rpc/bella_rose_admin_set_driver_status",{method:"POST",body:{p_user_id:button.dataset.user,p_status:action}});
        await openAdminDrivers();
      } catch (error) { button.disabled = false; alert(error.message || String(error)); }
    }));
  }
  const originalOpenAdmin = window.openAdmin;
  if (typeof originalOpenAdmin === "function") {
    window.openAdmin = async function(...args) {
      const result = await originalOpenAdmin.apply(this,args);
      if (window.bellaIsAdmin) {
        const tabs = document.querySelector(".admin-tabs");
        if (tabs && !document.getElementById("zinromDriversTab")) {
          const button = document.createElement("button"); button.id = "zinromDriversTab"; button.type = "button"; button.textContent = "Repartidores";
          button.addEventListener("click", async () => { document.querySelectorAll(".admin-tabs button").forEach(x => x.classList.remove("active")); button.classList.add("active"); await openAdminDrivers(); });
          tabs.appendChild(button);
        }
      }
      return result;
    };
  }
  const originalRenderAdmin = window.renderAdmin;
  if (typeof originalRenderAdmin === "function") {
    window.renderAdmin = function(tab,...args) {
      const result = originalRenderAdmin.call(this,tab,...args);
      if (tab === "orders" && window.bellaIsAdmin) injectDriverAssignments();
      return result;
    };
  }
  async function injectDriverAssignments() {
    try {
      await loadAdminDrivers();
      const table = document.querySelector("#adminContent table.admin-table tbody");
      if (!table) return;
      const orders = typeof window.getOrders === "function" ? window.getOrders() : [];
      [...table.rows].forEach((row,index) => {
        const order = orders[index]; if (!order || row.dataset.driverAssignment === "1") return;
        const cell = row.insertCell(Math.max(0,row.cells.length - 1));
        const select = document.createElement("select"); select.setAttribute("aria-label","Asignar repartidor");
        const placeholder = document.createElement("option"); placeholder.value = ""; placeholder.textContent = order.assignedDriverId ? "Cambiar repartidor" : "Asignar repartidor"; select.appendChild(placeholder);
        driverRows.filter(d => d.is_active).forEach(d => { const option = document.createElement("option"); option.value = d.user_id; option.textContent = d.display_name || d.email; if (order.assignedDriverId === d.user_id) option.selected = true; select.appendChild(option); });
        select.addEventListener("change", async () => {
          if (!select.value) return;
          try { await window.bellaDataRequest("/rpc/bella_rose_admin_assign_driver",{method:"POST",body:{p_order_id:order.dbId,p_driver_id:select.value}}); window.bellaLoadOrders && await window.bellaLoadOrders(); window.renderAdmin("orders"); window.showCartAddedToast?.("Pedido asignado al repartidor."); }
          catch (error) { alert("No se pudo asignar: " + (error.message || String(error))); }
        });
        cell.appendChild(select); row.dataset.driverAssignment = "1";
      });
    } catch (error) { console.warn("Zinrom driver assignment controls:",error); }
  }
})();