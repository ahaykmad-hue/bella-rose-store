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
          const rows = await window.bellaDataRequest("/driver_permissions?select=is_active&user_id=eq." + encodeURIComponent(user.id) + "&limit=1");
          window.bellaIsDriver = Array.isArray(rows) && rows.some(x => x.is_active === true);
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
  const originalOpenAccount = window.openAccount;
  if (typeof originalOpenAccount === "function") {
    window.openAccount = async function(...args) {
      const result = await originalOpenAccount.apply(this,args);
      if (window.bellaIsDriver) {
        window.closeAccount?.();
        await window.openDriverPanel();
      }
      return result;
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
    const rows = driverRows.map(d => '<tr><td>' + (d.display_name || "—") + '<br><small>' + (d.email || "") + '</small></td><td>' + (d.is_active ? "Activo" : "Desactivado") + '</td><td><button class="admin-action" data-email="' + encodeURIComponent(d.email || "") + '" data-active="' + d.is_active + '">' + (d.is_active ? "Desactivar" : "Reactivar") + '</button></td></tr>').join("");
    area.innerHTML = '<h3>Gestión de repartidores</h3><p class="admin-note">La persona debe registrarse primero en Zinrom. Después, introduce su correo para activar su acceso. Cada repartidor solo verá los pedidos que le asignes.</p><form id="zinromDriverAdminForm" class="admin-form"><div class="wide"><label>Correo electrónico de la cuenta registrada</label><input id="zinromDriverEmail" type="email" required placeholder="repartidor@correo.com"></div><div class="wide"><button class="admin-action" type="submit">Guardar acceso de repartidor</button></div></form><h4>Repartidores registrados</h4>' + (rows ? '<table class="admin-table"><thead><tr><th>Cuenta</th><th>Acceso</th><th>Acción</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p>Todavía no hay repartidores registrados.</p>');
    area.querySelector("#zinromDriverAdminForm").addEventListener("submit", async e => {
      e.preventDefault();
      const email = area.querySelector("#zinromDriverEmail").value.trim();
      try { await window.bellaDataRequest("/rpc/bella_rose_admin_set_driver",{method:"POST",body:{p_email:email,p_is_active:true}}); await openAdminDrivers(); window.showCartAddedToast?.("Acceso de repartidor guardado."); }
      catch (error) { alert("No se pudo guardar: " + (error.message || String(error))); }
    });
    area.querySelectorAll("button[data-email]").forEach(button => button.addEventListener("click", async () => {
      try { await window.bellaDataRequest("/rpc/bella_rose_admin_set_driver",{method:"POST",body:{p_email:decodeURIComponent(button.dataset.email),p_is_active:button.dataset.active !== "true"}}); await openAdminDrivers(); }
      catch (error) { alert(error.message || String(error)); }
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