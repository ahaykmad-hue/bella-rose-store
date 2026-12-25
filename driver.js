(() => {
  "use strict";
  function currentDriverLanguage() {
    try { const value = localStorage.getItem("zinromLanguage"); return ["es","fr","en","ar"].includes(value) ? value : "es"; }
    catch (_) { return "es"; }
  }
  const t = (es, fr, en, ar) => ({es,fr,en,ar}[currentDriverLanguage()] || es);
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
      title:["Panel del repartidor","Espace livreur","Driver panel","لوحة الموزع"], overview:["Resumen de actividad","Vue d’ensemble","Activity overview","ملخص النشاط"], ordersSection:["Gestión de pedidos","Gestion des commandes","Order management","إدارة الطلبات"],
      language:["Idioma","Langue","Language","اللغة"],
      assigned:["Pedidos asignados","Commandes attribuées","Assigned orders","الطلبات المخصصة"],
      empty:["No tienes pedidos asignados.","Aucune commande ne vous est attribuée.","No orders are assigned to you.","لا توجد طلبات مخصصة لك."],
      customer:["Cliente","Client","Customer","العميل"],
      phone:["Teléfono","Téléphone","Phone","الهاتف"],
      address:["Dirección","Adresse","Address","العنوان"],
      items:["Artículos","Articles","Items","المنتجات"],
      delivered:["Confirmar entrega","Confirmer la livraison","Confirm delivery","تأكيد التسليم"],
      departure:["Confirmar salida","Confirmer le départ","Confirm departure","تأكيد الانطلاق"],
      confirmDeparture:["¿Confirmas que sales con este pedido para entregarlo al cliente?","Confirmez-vous le départ avec cette commande pour la livrer au client ?","Confirm you are leaving with this order for delivery?","هل تؤكد انطلاقك بهذا الطلب لتسليمه للعميل؟"],
      departureDone:["Salida confirmada. El pedido está en camino.","Départ confirmé. La commande est en route.","Departure confirmed. The order is on the way.","تم تأكيد الانطلاق. الطلب في الطريق."],
      confirmDelivery:["¿Confirmas que has entregado este pedido al cliente?","Confirmez-vous avoir remis cette commande au client ?","Confirm that you handed this order to the customer?","هل تؤكد أنك سلمت هذا الطلب إلى العميل؟"],
      logout:["Cerrar sesión","Déconnexion","Sign out","تسجيل الخروج"],
      ready:["El pedido todavía no está listo para entrega.","La commande n'est pas encore prête.","This order is not ready for delivery yet.","الطلب غير جاهز للتسليم بعد."],
      confirm:["¿Confirmas que has entregado este pedido al cliente?","Confirmez-vous avoir remis cette commande au client ?","Confirm that you handed this order to the customer?","هل تؤكد أنك سلمت هذا الطلب إلى العميل؟"],
      done:["Entrega confirmada.","Livraison confirmée.","Delivery confirmed.","تم تأكيد التسليم."],
      loading:["Cargando pedidos…","Chargement des commandes…","Loading orders…","جارٍ تحميل الطلبات…"],
      intro:["Consulta tus entregas y actualiza el estado de cada pedido asignado.","Consultez vos livraisons et mettez à jour le statut de chaque commande attribuée.","View your deliveries and update each assigned order.","تابع عمليات التسليم وحدّث حالة كل طلب مخصص لك."],
      all:["Todos","Toutes","All","الكل"], pending:["Pendientes","En attente","Pending","قيد الانتظار"], route:["En camino","En livraison","On the way","في الطريق"], history:["Entregados","Livrées","Delivered","تم التسليم"],
      deliveredState:["Entregado","Livrée","Delivered","تم التسليم"], routeState:["En camino","En livraison","On the way","في الطريق"], pendingState:["Pendiente","En attente","Pending","قيد الانتظار"],
      wallet:["Mi monedero","Mon portefeuille","My wallet","محفظتي"],
      walletOpen:["Ver detalles","Voir les détails","View details","عرض التفاصيل"],
      available:["Saldo disponible","Solde disponible","Available balance","الرصيد المتاح"],
      earned:["Ganado por entregas","Gains des livraisons","Earned from deliveries","أرباح التوصيل"],
      reserved:["Importe reservado","Montant réservé","Reserved amount","المبلغ المحجوز"],
      perDelivery:["Comisión por entrega","Commission par livraison","Commission per delivery","عمولة كل توصيل"],
      movements:["Últimos movimientos","Derniers mouvements","Recent movements","آخر الحركات"],
      noMovements:["Todavía no hay movimientos en tu saldo.","Aucun mouvement sur votre solde pour le moment.","There are no balance movements yet.","لا توجد حركات في رصيدك حتى الآن."],
      requests:["Solicitudes de retirada","Demandes de retrait","Payout requests","طلبات السحب"],
      noRequests:["Todavía no has realizado solicitudes.","Vous n'avez pas encore effectué de demande.","You have not made any requests yet.","لم تقدم أي طلبات حتى الآن."],
      amount:["Importe (DH)","Montant (DH)","Amount (MAD)","المبلغ (درهم)"],
      method:["Método de retirada","Mode de retrait","Payout method","طريقة السحب"],
      cashplus:["Cash Plus","Cash Plus","Cash Plus","كاش بلوس"],
      transfer:["Transferencia bancaria","Virement bancaire","Bank transfer","تحويل بنكي"],
      wafacash:["Wafacash","Wafacash","Wafacash","وفاكاش"],
      payoutName:["Nombre completo del beneficiario","Nom complet du bénéficiaire","Recipient full name","الاسم الكامل للمستفيد"],
      payoutContact:["Teléfono","Téléphone","Phone number","رقم الهاتف"],
      payoutPhone:["Teléfono del beneficiario","Téléphone du bénéficiaire","Recipient phone number","رقم هاتف المستفيد"],
      payoutIdOptional:["DNI / documento de identidad (opcional)","CIN / pièce d’identité (facultatif)","ID document (optional)","رقم البطاقة الوطنية (اختياري)"],
      bankHolder:["Nombre completo del titular de la cuenta","Nom complet du titulaire du compte","Full account holder name","الاسم الكامل لصاحب الحساب"],
      bankDataType:["Tipo de dato bancario","Type de donnée bancaire","Bank detail type","نوع البيانات البنكية"],
      ribOption:["RIB (24 cifras)","RIB (24 chiffres)","RIB (24 digits)","RIB (24 رقماً)"],
      accountNumber:["Número de cuenta","Numéro de compte","Account number","رقم الحساب"],
      accountNumberHint:["Número de cuenta, solo cifras","Numéro de compte, chiffres uniquement","Account number, digits only","رقم الحساب، أرقام فقط"],
      ribHint:["RIB de 24 cifras","RIB de 24 chiffres","24-digit RIB","RIB من 24 رقماً"],
      bankDataHint:["Introduce el dato bancario elegido","Saisissez la donnée bancaire choisie","Enter the selected bank detail","أدخل البيانات البنكية المختارة"],
      bankConfirm:["Confirmo que los datos bancarios son correctos y pertenecen al titular indicado.","Je confirme que les coordonnées bancaires sont exactes et appartiennent au titulaire indiqué.","I confirm these bank details are correct and belong to the named account holder.","أؤكد أن البيانات البنكية صحيحة وتخص صاحب الحساب المذكور."],
      payoutSubmit:["Enviar solicitud","Envoyer la demande","Submit request","إرسال الطلب"],
      payoutCancel:["Cancelar","Annuler","Cancel","إلغاء"],
      payoutInvalid:["El importe supera tu saldo disponible.","Le montant dépasse votre solde disponible.","The amount exceeds your available balance.","المبلغ يتجاوز رصيدك المتاح."],
      payoutSuccess:["Solicitud enviada y saldo reservado.","Demande envoyée et solde réservé.","Request sent and balance reserved.","تم إرسال الطلب وحجز الرصيد."],
      payoutDetailsRequired:["Completa los datos para recibir el pago.","Renseignez les informations de paiement.","Complete the payment details.","أكمل بيانات استلام المبلغ."],
      payoutHint:["El importe quedará reservado hasta que administración revise la solicitud.","Le montant sera réservé jusqu’à l’examen par l’administration.","The amount will be reserved until admin review.","سيتم حجز المبلغ حتى تراجعه الإدارة."],
      bank:["Cuenta bancaria","Compte bancaire","Bank account","حساب بنكي"],
      details:["Datos para recibir el pago","Coordonnées de paiement","Payment details","بيانات استلام المبلغ"],
      detailsHint:["Indica los datos necesarios para recibir el importe.","Indiquez les informations nécessaires pour recevoir le montant.","Enter the details needed to receive the payment.","أدخل البيانات اللازمة لاستلام المبلغ."],
      request:["Solicitar retirada","Demander un retrait","Request payout","طلب سحب"],
      pendingRequest:["Pendiente","En attente","Pending","قيد الانتظار"],
      approvedRequest:["Aprobada","Approuvée","Approved","تمت الموافقة"],
      rejectedRequest:["Rechazada","Refusée","Rejected","مرفوض"],
      requestSent:["Solicitud enviada. El importe queda reservado hasta su revisión.","Demande envoyée. Le montant est réservé jusqu'à son examen.","Request sent. The amount is reserved until reviewed.","تم إرسال الطلب. تم حجز المبلغ حتى مراجعته."],
      walletError:["No se pudo cargar el saldo.","Impossible de charger le solde.","Could not load the balance.","تعذر تحميل الرصيد."],
      historyType:["Comisión por entrega","Commission de livraison","Delivery commission","عمولة التوصيل"],
      withdrawalType:["Retirada","Retrait","Withdrawal","سحب"],
      adjustmentType:["Ajuste administrativo","Ajustement administratif","Admin adjustment","تعديل إداري"],
      storeCreditType:["Conversión a saldo de tienda","Conversion en crédit boutique","Store credit conversion","تحويل إلى رصيد المتجر"],
      walletIntro:["Consulta tus ganancias y el saldo disponible de tus entregas.","Consultez vos gains et le solde disponible de vos livraisons.","View your earnings and available delivery balance.","اطلع على أرباحك ورصيد التوصيل المتاح."],
      payoutSoon:["Las solicitudes de retirada se activarán cuando esté lista la revisión y aprobación desde administración. Tu saldo no se descontará antes de esa aprobación.","Les demandes de retrait seront activées lorsque la validation par l’administration sera prête. Votre solde ne sera pas débité avant cette validation.","Payout requests will be enabled once admin review and approval are ready. Your balance will not be deducted before approval.","سيتم تفعيل طلبات السحب بعد تجهيز مراجعة وموافقة الإدارة. لن يتم خصم رصيدك قبل الموافقة."],
      order:["Pedido asignado","Commande attribuée","Assigned order","طلب مخصص"], noEligibleOrders:["No hay pedidos disponibles para confirmar.","Aucune commande disponible à confirmer.","No orders are available to confirm.","لا توجد طلبات متاحة للتأكيد."], loadError:["No se pudieron cargar los pedidos","Impossible de charger les commandes","Could not load orders","تعذر تحميل الطلبات"]
    };
    const index = ({es:0,fr:1,en:2,ar:3}[currentDriverLanguage()] ?? 0);
    return words[key][index];
  }
  let driverOrdersCache = [];
  let driverOrdersFilter = "all";
  function ensureDriverPanel() {
    const host = document.getElementById("accountContent");
    return host || null;
  }
  window.closeDriverPanel = function() {
    const host = document.getElementById("accountContent");
    if (host) delete host.dataset.driverPanel;
    const title = document.getElementById("accountTitle");
    if (title) title.textContent = (window.ct ? window.ct("profile") : "Mi cuenta");
  };
  window.openDriverPanel = async function() {
    if (!window.bellaIsDriver || !window.bellaCurrentUser?.id) return;
    const host = ensureDriverPanel();
    if (!host) return;
    const title = document.getElementById("accountTitle");
    if (title) title.textContent = driverLabel("title");
    host.dataset.driverPanel = "true";
    host.innerHTML = `
      <style>
        #accountContent[data-driver-panel="true"]{color:#263445;padding-bottom:18px}
        #accountContent[data-driver-panel="true"] *{box-sizing:border-box}
        .zd-welcome{position:relative;overflow:hidden;padding:18px 20px 20px;border-radius:18px;background:linear-gradient(125deg,#183b56 0%,#245b70 58%,#287d82 100%);color:#fff;margin:4px 0 16px;box-shadow:0 10px 26px #173b5626}
        .zd-welcome:after{content:"";position:absolute;width:150px;height:150px;border:22px solid #ffffff12;border-radius:50%;right:-48px;top:-65px}
        .zd-welcome small{display:block;color:#c8e6e8;font-size:10px;font-weight:800;letter-spacing:1.7px;text-transform:uppercase}
        .zd-welcome h3{display:none}
        .zd-welcome-intro{margin:0 2px 14px;color:#536b75;font-size:12px;line-height:1.55}.zd-welcome .zd-wallet{position:relative;z-index:1;margin:12px 0 0;padding:10px;border:1px solid #ffffff45;background:#ffffffeb}.zd-welcome .zd-wallet-toggle-label{color:#536b75}.zd-welcome .zd-wallet-toggle-amount{color:#155b61}.zd-welcome .zd-wallet-toggle-action{color:#287d82}
        .zd-language-label{display:block;position:relative;z-index:2;margin:15px 0 6px;color:#e7f4f6;font-size:11px;font-weight:700}.zd-language{position:relative;z-index:2;width:100%;max-width:230px;min-height:40px;border:1px solid #b7d7dc;border-radius:9px;padding:8px 11px;background:#fff;color:#183b56;font:600 13px Arial,sans-serif}.zd-section-label{margin:15px 0 9px;color:#607080;font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase}
        .zd-wallet{margin:0 0 20px;padding:12px;border:1px solid #dce7e9;border-radius:16px;background:#f7fbfb}
        .zd-wallet-toggle{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px;border:0;background:transparent;color:#183b56;text-align:left;cursor:pointer}
        .zd-wallet-toggle-main{display:grid;gap:4px;min-width:0}
        .zd-wallet-toggle-label{font-size:11px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;color:#607780}
        .zd-wallet-toggle-amount{font-size:25px;line-height:1.2;font-weight:800;color:#155b61;overflow-wrap:anywhere}
        .zd-wallet-toggle-action{display:flex;align-items:center;gap:7px;flex:0 0 auto;color:#287d82;font-size:11px;font-weight:750}
        .zd-wallet-toggle[aria-expanded="true"] .zd-wallet-chevron{transform:rotate(180deg)}
        .zd-wallet-chevron{transition:transform .2s}
        .zd-wallet-details{padding-top:12px;margin-top:12px;border-top:1px solid #dce7e9}
        .zd-wallet-details[hidden]{display:none!important}
        .zd-wallet-intro{margin:0 0 12px;color:#536b75;font-size:12px;line-height:1.55}
        .zd-wallet-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
        .zd-wallet-stat{min-width:0;padding:12px;border:1px solid #e0e9e9;border-radius:12px;background:#fff}.zd-wallet-stat-primary{background:#eaf4f5;border-color:#b9d6d8}.zd-wallet-stat-primary b{font-size:24px;color:#155b61}
        .zd-wallet-stat b{display:block;color:#183b56;font-size:20px;line-height:1.2;overflow-wrap:anywhere}
        .zd-wallet-stat span{display:block;margin-top:5px;color:#637780;font-size:10px;font-weight:650}
        .zd-wallet-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:9px}
        .zd-wallet-box{min-width:0;padding:10px;border:1px solid #e0e9e9;border-radius:11px;background:#fff}
        .zd-wallet-box h4{margin:0 0 7px;color:#234b5b;font-size:12px}
        .zd-wallet-list{display:grid;gap:7px}
        .zd-wallet-row{display:flex;justify-content:space-between;align-items:center;gap:7px;padding:8px 9px;border:1px solid #c5d5d5;border-radius:9px;background:#e4eeee;font-size:10px;color:#294b55}
        .zd-wallet-row:last-child{border-bottom:1px solid #c5d5d5}
        .zd-wallet-row b{color:#163d49;white-space:nowrap;font-size:11px}
        .zd-wallet-request-row{background:#244b57;border:1px solid #163b46;border-radius:11px;padding:11px 12px;color:#fff;box-shadow:0 2px 7px rgba(16,45,55,.14)}
        .zd-wallet-request-row span{color:#fff;font-size:12px;font-weight:800;line-height:1.4}
        .zd-wallet-request-row small{display:inline-block;margin-top:5px;color:#d5e6e9!important;font-size:11px;font-weight:650}
        .zd-wallet-request-row b{color:#fff;font-size:13px;font-weight:850}
        .zd-wallet-movement small{display:block;margin-top:4px;color:#405e68;font-size:10px;font-weight:650}
        .zd-wallet-empty{color:#70828a;font-size:11px;line-height:1.5}
        .zd-payout-box{margin-top:10px}
        .zd-payout-open{width:100%;border:0;border-radius:10px;background:#207b78;color:#fff;padding:12px;font-weight:750;cursor:pointer}
        .zd-payout-form[hidden]{display:none!important}
        .zd-payout-form{margin-top:12px;padding:12px;border:1px solid #dce7e9;border-radius:12px;background:#f8fbfb}
        .zd-payout-form input:read-only{background:#edf4f3;color:#155b61;font-weight:800}
        .zd-payout-form .zd-payout-error{grid-column:1/-1;margin:0;padding:10px;border:1px solid #e4a2a2;border-radius:9px;background:#fff0f0;color:#a32323;font-size:11px;font-weight:750}
        .zd-payout-form input.zd-invalid,.zd-payout-form select.zd-invalid,.zd-payout-form .zd-bank-confirm.zd-invalid{border:2px solid #cf4545!important;background:#fff0f0!important;color:#a32323!important}.zd-payout-form .zd-bank-confirm.zd-invalid{padding:8px;border-radius:9px}.zd-payout-form small#zdBankExtraHint{color:#75868d;font-size:10px;font-weight:600}
        .zd-payout-form .zd-payout-cancel{background:#eef3f3;color:#46616a;border:1px solid #d3e0e1}
        .zd-payout-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .zd-payout-form label{display:grid;gap:6px;color:#536b75;font-size:11px;font-weight:700}
        .zd-payout-form input,.zd-payout-form select,.zd-payout-form textarea{width:100%;min-width:0;box-sizing:border-box;border:1px solid #d6e1e3;border-radius:9px;padding:10px;background:#fff;color:#263d48;font:inherit}
        .zd-payout-form [hidden]{display:none!important}
        .zd-payout-form #zdCashFields,.zd-payout-form #zdBankFields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .zd-payout-form #zdCashFields[hidden],.zd-payout-form #zdBankFields[hidden]{display:none!important}
        .zd-payout-form .zd-bank-confirm{grid-column:1/-1;display:flex;align-items:flex-start;gap:8px;line-height:1.45}
        .zd-payout-form .zd-bank-confirm input{width:18px;min-width:18px;margin:0;accent-color:#207b78}
        .zd-payout-form .zd-bank-confirm span{font-weight:600}
        @media(max-width:560px){.zd-payout-form #zdCashFields,.zd-payout-form #zdBankFields{grid-template-columns:1fr}.zd-payout-form .zd-bank-confirm{grid-column:auto}}
        .zd-payout-details{grid-column:1/-1}
        .zd-payout-form button{grid-column:1/-1;border:0;border-radius:10px;background:#207b78;color:#fff;padding:12px;font-weight:700;cursor:pointer}
        .zd-payout-form button:disabled{opacity:.6}
        .zd-wallet-note{margin:8px 0 0;color:#75868d;font-size:10px;line-height:1.5}
        .zd-wallet-loading{padding:12px;color:#71838a;font-size:11px}
        @media(max-width:560px){.zd-wallet-columns{grid-template-columns:1fr}.zd-payout-form{grid-template-columns:1fr}.zd-payout-details,.zd-payout-form button{grid-column:auto}}
        .zd-driver-panel,.zd-driver-subpanel{margin:10px 0;border:1px solid #dce5ea;border-radius:13px;background:#fff;box-shadow:0 3px 12px #1b354308;overflow:hidden}
        .zd-driver-panel>summary,.zd-driver-subpanel>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:13px 15px;color:#244b5d;font-size:13px;font-weight:800;cursor:pointer;list-style:none}
        .zd-driver-panel>summary::-webkit-details-marker,.zd-driver-subpanel>summary::-webkit-details-marker{display:none}
        .zd-driver-panel>summary:after,.zd-driver-subpanel>summary:after{content:"⌄";color:#287d82;font-size:18px;transition:transform .2s}
        .zd-driver-panel[open]>summary:after,.zd-driver-subpanel[open]>summary:after{transform:rotate(180deg)}
        .zd-driver-panel[open]>summary,.zd-driver-subpanel[open]>summary{background:#edf5f5;border-bottom:1px solid #dce5ea}
        .zd-driver-panel-content,.zd-driver-subcontent{padding:10px;min-width:0}
        .zd-driver-subpanel{margin:8px 0;box-shadow:none;border-color:#e2ebeb}
        .zd-driver-subpanel>summary{min-height:42px;padding:10px 12px;font-size:12px}
        .zd-driver-subcontent{padding:10px 12px}
        .zd-driver-panel-content .zd-stats{margin:0}
        .zd-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:0 0 17px}
        .zd-stat{min-width:0;padding:13px 14px;border:1px solid #b9d1df;border-radius:13px;background:linear-gradient(145deg,#e8f1f7 0%,#d8e7f0 100%);text-align:left;box-shadow:0 3px 12px #1b35430a}
        .zd-stat b{display:block;font-size:25px;line-height:1.1;color:#183b56}
        .zd-stat span{display:block;font-size:11px;font-weight:700;color:#456276;margin-top:5px}
        .zd-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:0 0 13px}
        .zd-tabs button{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;white-space:normal;text-align:left;border:1px solid #dce5ea;border-radius:12px;background:#fff;color:#34495a;padding:12px;font-size:12px;font-weight:700;box-shadow:0 2px 8px #1b354308}
        .zd-tabs button span{display:inline-grid;place-items:center;min-width:25px;height:25px;padding:0 6px;border-radius:8px;background:#edf3f6;color:#31566b;font-size:12px}
        .zd-tabs button[aria-pressed="true"]{background:#eaf4f5;border-color:#287d82;color:#174b5c;box-shadow:inset 0 0 0 1px #287d8230}
        .zd-tabs button[aria-pressed="true"] span{background:#287d82;color:#fff}
        .zd-order{border:1px solid #e3eaf0;border-radius:15px;background:#fff;padding:15px;margin:10px 0;box-shadow:0 5px 16px #20384a0b}
        .zd-order-head{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}
        .zd-order-head strong{font-size:14px;color:#263b4b}
        .zd-pill{font-size:11px;font-weight:700;border-radius:20px;padding:6px 10px;background:#edf3f6;color:#476273}
        .zd-pill.is-delivered{background:#e5f6eb;color:#176b39;border:1px solid #b9e5c7}
        .zd-order .zd-order-action{width:100%;border:0;border-radius:10px;background:#207b78;color:#fff;padding:13px;font-weight:700;margin-top:9px;cursor:pointer}
        .zd-order .zd-order-action:disabled{opacity:.6;cursor:wait}
        .zd-order .zd-order-complete{width:100%;margin-top:10px;padding:10px;border-radius:10px;background:#eaf7ee;color:#176b39;font-size:12px;font-weight:750;text-align:center}
        .zd-order p{margin:9px 0;color:#526575;font-size:13px;line-height:1.55;overflow-wrap:anywhere}
        .zd-order button{width:100%;border:0;border-radius:10px;background:#207b78;color:#fff;padding:13px;font-weight:700;margin-top:9px;cursor:pointer}
        .zd-order button:active{background:#155e5c}
        .zd-empty{padding:24px 16px;border:1px dashed #cbd9e1;border-radius:14px;text-align:center;color:#637687;background:#f8fbfc;font-size:13px;line-height:1.5}
        #zinromDriverLogout{display:flex!important;align-items:center!important;justify-content:center!important;gap:9px!important;background:linear-gradient(135deg,#244f6b 0%,#17384f 100%)!important;color:#fff!important;border:1px solid #315f7b!important;border-radius:12px!important;padding:13px 16px!important;font-size:13px!important;font-weight:750!important;letter-spacing:.2px!important;box-shadow:0 5px 14px #17384f2b!important;transition:transform .18s ease,box-shadow .18s ease,filter .18s ease!important}#zinromDriverLogout:before{content:"↪";font-size:17px;line-height:1;font-weight:800}#zinromDriverLogout:hover{filter:brightness(1.08);box-shadow:0 7px 18px #17384f38!important;transform:translateY(-1px)}#zinromDriverLogout:active{transform:translateY(0);box-shadow:0 3px 8px #17384f28!important}#zinromDriverLogout:focus-visible{outline:3px solid #83b8d2;outline-offset:3px}
        @media(min-width:600px){.zd-stats{grid-template-columns:repeat(4,minmax(0,1fr))}.zd-tabs{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media(max-width:360px){.zd-stats,.zd-tabs{gap:6px}.zd-stat{padding:11px}.zd-tabs button{padding:10px 9px;font-size:11px}}
      </style>
      <section class="zd-welcome"><small>ZINROM · REPARTO</small><div class="zd-wallet" aria-label="${driverLabel("wallet")}">
        <button type="button" class="zd-wallet-toggle" id="zdWalletToggle" aria-expanded="false" aria-controls="zdWalletDetails">
          <span class="zd-wallet-toggle-main"><span class="zd-wallet-toggle-label">${driverLabel("available")}</span><strong class="zd-wallet-toggle-amount" id="zdWalletAvailable">— DH</strong></span>
          <span class="zd-wallet-toggle-action">${driverLabel("walletOpen")} <span class="zd-wallet-chevron" aria-hidden="true">⌄</span></span>
        </button>
        <div class="zd-wallet-details" id="zdWalletDetails" hidden>
          <p class="zd-wallet-intro">${driverLabel("walletIntro")}</p>
          <details class="zd-driver-subpanel"><summary>${driverLabel("overview")}</summary><div class="zd-driver-subcontent"><div id="zdWalletStats" class="zd-wallet-stats"><div class="zd-wallet-loading">${driverLabel("loading")}</div></div></div></details>
          <details class="zd-driver-subpanel"><summary>${driverLabel("movements")}</summary><div class="zd-driver-subcontent"><div id="zdWalletMovements" class="zd-wallet-list">${driverLabel("loading")}</div></div></details>
          <details class="zd-driver-subpanel"><summary>${driverLabel("requests")}</summary><div class="zd-driver-subcontent"><div id="zdWalletRequests" class="zd-wallet-list">${driverLabel("loading")}</div></div></details>
          <details class="zd-driver-subpanel zd-payout-box">
            <summary>${driverLabel("request")}</summary>
            <div class="zd-driver-subcontent">
            <button type="button" class="zd-payout-open" id="zdPayoutOpen">${driverLabel("request")}</button>
            <form id="zdPayoutForm" class="zd-payout-form" novalidate hidden>
              <label><span>${driverLabel("available")}</span><input id="zdPayoutAvailable" type="text" readonly value="— DH"></label>
              <label><span>${driverLabel("amount")}</span><input id="zdPayoutAmount" type="number" min="0.01" step="0.01" inputmode="decimal" required></label>
              <label><span>${driverLabel("method")}</span><select id="zdPayoutMethod" required><option value="cash_plus">${driverLabel("cashplus")}</option><option value="wafacash">${driverLabel("wafacash")}</option><option value="bank_transfer">${driverLabel("transfer")}</option></select></label>
              <div id="zdCashFields" class="zd-payout-details">
                <label><span>${driverLabel("payoutName")}</span><input id="zdPayoutName" type="text" maxlength="120" required></label>
                <label><span>${driverLabel("payoutPhone")}</span><input id="zdPayoutContact" type="tel" maxlength="40" required></label>
                <label><span>${driverLabel("payoutIdOptional")}</span><input id="zdPayoutIdentity" type="text" maxlength="40"></label>
              </div>
              <div id="zdBankFields" class="zd-payout-details" hidden>
                <label><span>${driverLabel("bank")}</span><select id="zdPayoutBank" required>
                  <option value="al_barid_bank">Al Barid Bank</option><option value="cih">CIH Bank</option>
                  <option value="banque_populaire">Banque Populaire (البنك الشعبي)</option><option value="attijariwafa">Attijariwafa Bank (Tijari)</option>
                </select></label>
                <label><span>${driverLabel("bankHolder")}</span><input id="zdBankHolder" type="text" maxlength="120"></label>
                <label><span>${driverLabel("bankDataType")}</span><select id="zdBankExtraType"><option value="rib">${driverLabel("ribOption")}</option><option value="account_number">${driverLabel("accountNumber")}</option></select></label>
                <label><span id="zdBankExtraLabel">${driverLabel("ribHint")}</span><input id="zdBankIban" type="text" inputmode="numeric" maxlength="34" autocomplete="off" required><small id="zdBankExtraHint">${driverLabel("ribHint")}</small></label>
                <label class="zd-bank-confirm"><input id="zdBankConfirm" type="checkbox"><span>${driverLabel("bankConfirm")}</span></label>
              </div>
              <p id="zdPayoutError" class="zd-payout-error" role="alert" hidden></p>
              <p class="zd-wallet-note zd-payout-details">${driverLabel("payoutHint")}</p>
              <button type="submit" id="zdPayoutSubmit">${driverLabel("payoutSubmit")}</button>
              <button type="button" class="zd-payout-cancel" id="zdPayoutCancel">${driverLabel("payoutCancel")}</button>
            </form>
            </div>
          </details>
        </div>
      </div><label class="zd-language-label" for="zdLanguage">${driverLabel("language")}</label><select id="zdLanguage" class="zd-language"><option value="es">Español</option><option value="fr">Français</option><option value="en">English</option><option value="ar">العربية</option></select></section>
      <p class="zd-welcome-intro">${driverLabel("intro")}</p>
      <details class="zd-driver-panel">
        <summary>${driverLabel("overview")}</summary>
        <div class="zd-driver-panel-content"><div class="zd-stats" id="zdStats" aria-live="polite"></div></div>
      </details>
      <details class="zd-driver-panel">
        <summary>${driverLabel("ordersSection")}</summary>
        <div class="zd-driver-panel-content"><div id="zinromDriverOrders" aria-live="polite" class="zd-orders">${driverLabel("loading")}</div></div>
      </details>
      <button type="button" class="account-primary" id="zinromDriverLogout" style="width:100%;margin:18px 0 8px">${driverLabel("logout")}</button>`;
    const walletToggle=host.querySelector("#zdWalletToggle");
    if(walletToggle){walletToggle.addEventListener("click",()=>{const details=host.querySelector("#zdWalletDetails");const expanded=walletToggle.getAttribute("aria-expanded")==="true";walletToggle.setAttribute("aria-expanded",String(!expanded));details.hidden=expanded;});}
    const languageSelect=host.querySelector("#zdLanguage");
    if(languageSelect){
      languageSelect.value=currentDriverLanguage();
      languageSelect.addEventListener("change",()=>{
        if(typeof window.setLang==="function") window.setLang(languageSelect.value);
        window.openDriverPanel();
      });
    }
    host.querySelector("#zinromDriverLogout").addEventListener("click",()=>window.bellaAuthSignOut?.());
    const payoutOpen=host.querySelector("#zdPayoutOpen"), payoutForm=host.querySelector("#zdPayoutForm");
    const payoutAmount=host.querySelector("#zdPayoutAmount"), payoutError=host.querySelector("#zdPayoutError");
    const payoutAvailable=host.querySelector("#zdPayoutAvailable"), payoutMethod=host.querySelector("#zdPayoutMethod");
    const moneyPayout=value=>Number(value||0).toLocaleString(currentDriverLanguage(),{minimumFractionDigits:2,maximumFractionDigits:2})+" DH";
    const setPayoutError=(message,invalid)=>{payoutError.textContent=message||"";payoutError.hidden=!message;payoutAmount.classList.toggle("zd-invalid",!!invalid);};
    const markPayoutField=(field,invalid)=>{if(field)field.classList.toggle("zd-invalid",!!invalid);};
    payoutOpen.addEventListener("click",()=>{payoutForm.hidden=false;payoutOpen.hidden=true;updatePayoutAmount();});
    host.querySelector("#zdPayoutCancel").addEventListener("click",()=>{payoutForm.reset();payoutForm.hidden=true;payoutOpen.hidden=false;setPayoutError("",false);updatePayoutAmount();});
    const updatePayoutAmount=()=>{
      const available=Number(payoutAvailable.dataset.amount||0);
      const amount=Number(payoutAmount.value);
      const invalid=!!payoutAmount.value&&(!Number.isFinite(amount)||amount<=0||amount>available);
      setPayoutError(invalid?driverLabel("payoutInvalid"):"",invalid);
      host.querySelector("#zdPayoutSubmit").disabled=invalid;
    };
    payoutAmount.addEventListener("input",updatePayoutAmount);
    payoutForm.addEventListener("input",event=>{if(event.target.matches("input,select"))event.target.classList.remove("zd-invalid");});
    payoutForm.addEventListener("change",event=>{if(event.target.matches("input,select"))event.target.classList.remove("zd-invalid");if(event.target.id==="zdBankConfirm")event.target.closest(".zd-bank-confirm")?.classList.remove("zd-invalid");});
    const cashFields=host.querySelector("#zdCashFields"), bankFields=host.querySelector("#zdBankFields");
    const togglePayoutFields=()=>{
      const isBank=payoutMethod.value==="bank_transfer";
      cashFields.hidden=isBank;bankFields.hidden=!isBank;
      host.querySelector("#zdPayoutName").required=!isBank;
      host.querySelector("#zdPayoutContact").required=!isBank;
      host.querySelector("#zdBankHolder").required=isBank;
      host.querySelector("#zdBankExtraType").required=isBank;
      host.querySelector("#zdBankIban").required=isBank;
      const ribSelected=host.querySelector("#zdBankExtraType").value==="rib";
      host.querySelector("#zdBankExtraLabel").textContent=driverLabel("bankDataHint");
      host.querySelector("#zdBankIban").placeholder=ribSelected?driverLabel("ribHint"):driverLabel("accountNumber");
      host.querySelector("#zdBankExtraHint").textContent=ribSelected?driverLabel("ribHint"):driverLabel("accountNumberHint");
      host.querySelector("#zdBankIban").maxLength=ribSelected?24:34;
      host.querySelector("#zdBankConfirm").required=isBank;
    };
    payoutMethod.addEventListener("change",()=>{togglePayoutFields();payoutForm.querySelectorAll(".zd-invalid").forEach(el=>el.classList.remove("zd-invalid"));});
    host.querySelector("#zdBankExtraType").addEventListener("change",()=>{togglePayoutFields();host.querySelector("#zdBankIban").classList.remove("zd-invalid");});
    togglePayoutFields();
    payoutForm.addEventListener("submit",async event=>{
      event.preventDefault();updatePayoutAmount();
      if(!payoutAmount.value){setPayoutError(driverLabel("payoutDetailsRequired"),true);return;}
      if(payoutError.hidden===false)return;
      const amount=Number(payoutAmount.value), isBank=payoutMethod.value==="bank_transfer";
      let payoutDetails;
      if(isBank){
        const bank=host.querySelector("#zdPayoutBank").value;
        const holder=host.querySelector("#zdBankHolder").value.trim();
        const extraType=host.querySelector("#zdBankExtraType").value;
        const extraValue=host.querySelector("#zdBankIban").value.trim().replace(/\s+/g,"");
        const confirmed=host.querySelector("#zdBankConfirm").checked;
        const validExtra=extraType==="rib"?/^\d{24}$/.test(extraValue):/^\d{4,34}$/.test(extraValue);
        markPayoutField(host.querySelector("#zdPayoutBank"),!bank);
        markPayoutField(host.querySelector("#zdBankHolder"),!holder);
        markPayoutField(host.querySelector("#zdBankExtraType"),!extraType);
        markPayoutField(host.querySelector("#zdBankIban"),!validExtra);
        markPayoutField(host.querySelector("#zdBankConfirm").closest(".zd-bank-confirm"),!confirmed);
        if(!bank||!holder||!validExtra||!confirmed){
          setPayoutError(driverLabel("payoutDetailsRequired"),false);return;
        }
        payoutDetails={bank_code:bank,bank_name:host.querySelector("#zdPayoutBank").selectedOptions[0].textContent,account_holder_name:holder,[extraType]:extraValue,data_confirmed:confirmed};
      }else{
        const name=host.querySelector("#zdPayoutName").value.trim();
        const phone=host.querySelector("#zdPayoutContact").value.trim();
        const identity=host.querySelector("#zdPayoutIdentity").value.trim();
        markPayoutField(host.querySelector("#zdPayoutName"),!name);
        markPayoutField(host.querySelector("#zdPayoutContact"),!phone);
        if(!name||!phone){setPayoutError(driverLabel("payoutDetailsRequired"),false);return;}
        payoutDetails={recipient_name:name,phone_or_account:phone,identity_document:identity||null};
      }
      const submit=host.querySelector("#zdPayoutSubmit");submit.disabled=true;
      try{
        await window.bellaDataRequest("/rpc/bella_rose_driver_request_payout",{method:"POST",body:{p_amount_mad:amount,p_request_type:"cash",p_payout_method:payoutMethod.value,p_payout_details:payoutDetails}});
        payoutForm.reset();payoutForm.hidden=true;payoutOpen.hidden=false;setPayoutError("",false);
        window.showCartAddedToast?.(driverLabel("payoutSuccess"));
        await window.loadZinromDriverWallet();
      }catch(error){
        const message=String(error.message||error);
        const insufficient=message.includes("INSUFFICIENT_AVAILABLE_BALANCE");
        setPayoutError(insufficient?driverLabel("payoutInvalid"):message,insufficient);
        submit.disabled=false;
      }
    });
    await Promise.all([window.loadZinromDriverOrders(), window.loadZinromDriverWallet()]);
  };
  function driverCustomerGroups(orders) {
    const groups=new Map();
    orders.forEach(order=>{
      const customerId=order.customer_id?String(order.customer_id):"";
      const email=String(order.customer_email||"").trim().toLowerCase();
      const key=customerId?"customer:"+customerId:email?"email:"+email:"order:"+order.id;
      if(!groups.has(key)) groups.set(key,{key,customerId:customerId||null,email:email||null,orders:[]});
      groups.get(key).orders.push(order);
    });
    return [...groups.values()];
  }
  function renderDriverOrders() {
    const host=document.getElementById("zinromDriverOrders");
    const stats=document.getElementById("zdStats");
    if(!host||!stats)return;
    const orders=driverOrdersCache;
    const pending=orders.filter(o=>!["shipped","arrived","delivered","completed"].includes(String(o.status||"").toLowerCase()));
    const route=orders.filter(o=>["shipped","arrived"].includes(String(o.status||"").toLowerCase()));
    const delivered=orders.filter(o=>["delivered","completed"].includes(String(o.status||"").toLowerCase()));
    stats.innerHTML=[
      [orders.length,driverLabel("assigned")],
      [pending.length,driverLabel("pending")],
      [route.length,driverLabel("route")],
      [delivered.length,driverLabel("history")]
    ].map(([n,label])=>'<div class="zd-stat"><b>'+n+'</b><span>'+label+'</span></div>').join("");
    host.innerHTML="";
    const groups=driverCustomerGroups(orders);
    if(!groups.length){
      const actions=document.createElement("section");actions.className="zd-order zd-driver-actions-empty";
      const title=document.createElement("strong");title.textContent=driverLabel("ordersSection");actions.appendChild(title);
      const empty=document.createElement("div");empty.className="zd-empty";empty.textContent=driverLabel("empty");actions.appendChild(empty);
      [["departure","departure"],["delivered","delivered"]].forEach(([key,label])=>{
        const button=document.createElement("button");button.type="button";button.className="zd-order-action";button.textContent=driverLabel(label);button.disabled=true;button.setAttribute("aria-disabled","true");button.title=driverLabel("noEligibleOrders");actions.appendChild(button);
      });
      host.appendChild(actions);return;
    }
    groups.forEach(group=>{
      const eligibleDeparture=group.orders.filter(o=>["pending","confirmed","preparing"].includes(String(o.status||"").toLowerCase()));
      const eligibleDelivery=group.orders.filter(o=>["shipped","arrived"].includes(String(o.status||"").toLowerCase()));
      const wrapper=document.createElement("section");wrapper.className="zd-order zd-customer-group";
      const groupHead=document.createElement("div");groupHead.className="zd-order-head";
      const groupTitle=document.createElement("strong");groupTitle.textContent=(group.orders[0].customer_name||driverLabel("customer"))+" · "+group.orders.length+" "+(group.orders.length===1?"pedido":"pedidos");
      groupHead.appendChild(groupTitle);wrapper.appendChild(groupHead);
      const groupPhone=group.orders.find(o=>o.customer_phone)?.customer_phone;
      const groupAddress=group.orders.find(o=>o.delivery_address||o.city);
      if(groupPhone){const p=document.createElement("p");p.textContent=driverLabel("phone")+": "+groupPhone;wrapper.appendChild(p)}
      if(groupAddress){const p=document.createElement("p");p.textContent=driverLabel("address")+": "+[groupAddress.delivery_address,groupAddress.city].filter(Boolean).join(", ");wrapper.appendChild(p)}
      const departureButton=document.createElement("button");departureButton.type="button";departureButton.className="zd-order-action";
      departureButton.textContent=driverLabel("departure")+" · "+eligibleDeparture.length;
      departureButton.disabled=!eligibleDeparture.length;
      if(eligibleDeparture.length) departureButton.addEventListener("click",()=>window.confirmZinromDriverCustomerAction(group,"departure",departureButton));
      else {departureButton.setAttribute("aria-disabled","true");departureButton.title=driverLabel("noEligibleOrders")}
      wrapper.appendChild(departureButton);
      const deliveryButton=document.createElement("button");deliveryButton.type="button";deliveryButton.className="zd-order-action";
      deliveryButton.textContent=driverLabel("delivered")+" · "+eligibleDelivery.length;
      deliveryButton.disabled=!eligibleDelivery.length;
      if(eligibleDelivery.length) deliveryButton.addEventListener("click",()=>window.confirmZinromDriverCustomerAction(group,"delivery",deliveryButton));
      else {deliveryButton.setAttribute("aria-disabled","true");deliveryButton.title=driverLabel("noEligibleOrders")}
      wrapper.appendChild(deliveryButton);
      group.orders.forEach(order=>{
        const card=document.createElement("article");card.className="zd-order";
        const status=String(order.status||"").toLowerCase();
        const statusText=["delivered","completed"].includes(status)?driverLabel("deliveredState"):["shipped","arrived"].includes(status)?driverLabel("routeState"):driverLabel("pendingState");
        const head=document.createElement("div");head.className="zd-order-head";
        const title=document.createElement("strong");title.textContent=driverLabel("order")+" · "+String(order.order_number||order.id||"");
        const pill=document.createElement("span");pill.className="zd-pill"+(["delivered","completed"].includes(status)?" is-delivered":"");pill.textContent=statusText;
        head.append(title,pill);card.appendChild(head);
        const items=(order.order_items||[]).map(x=>(x.product_name||"")+( " × "+Number(x.quantity||0))).join(", ");
        if(items){const p=document.createElement("p");p.textContent=driverLabel("items")+": "+items;card.appendChild(p)}
        wrapper.appendChild(card);
      });
      host.appendChild(wrapper);
    });
  }
  window.loadZinromDriverOrders = async function() {
    const host=document.getElementById("zinromDriverOrders");
    if(!host||!window.bellaIsDriver||!window.bellaCurrentUser?.id)return;
    try{
      const rows=await window.bellaDataRequest("/orders?select=*,order_items(*)&assigned_driver_id=eq."+encodeURIComponent(window.bellaCurrentUser.id)+"&order=created_at.desc");
      driverOrdersCache=Array.isArray(rows)?rows:[];
      renderDriverOrders();
    }catch(error){host.textContent=driverLabel("loadError")+": "+(error.message||String(error))}
  };
  window.loadZinromDriverWallet = async function() {
    const stats=document.getElementById("zdWalletStats"), movements=document.getElementById("zdWalletMovements"), requests=document.getElementById("zdWalletRequests");
    if(!stats||!movements||!requests||!window.bellaIsDriver||!window.bellaCurrentUser?.id)return;
    const money=value=>Number(value||0).toLocaleString(currentDriverLanguage(),{minimumFractionDigits:2,maximumFractionDigits:2})+" DH";
    try {
      const summary=await window.bellaDataRequest("/rpc/bella_rose_driver_wallet_summary",{method:"POST",body:{}});
      const data=typeof summary==="string"?JSON.parse(summary):summary;
      const available=document.getElementById("zdWalletAvailable");
      if(available) available.textContent=money(data.available_mad);
      const payoutAvailable=document.getElementById("zdPayoutAvailable"); if(payoutAvailable){payoutAvailable.value=money(data.available_mad);payoutAvailable.dataset.amount=String(Number(data.available_mad||0));}
      const payoutAmount=document.getElementById("zdPayoutAmount"); if(payoutAmount){payoutAmount.max=String(Number(data.available_mad||0));payoutAmount.dispatchEvent(new Event("input",{bubbles:true}));}
      const cards=[[data.available_mad,driverLabel("available")],[data.earned_total_mad,driverLabel("earned")],[data.reserved_mad,driverLabel("reserved")],[data.commission_per_delivery_mad,driverLabel("perDelivery")]];
      stats.innerHTML=cards.map(([value,label],index)=>'<div class="zd-wallet-stat'+(index===0?' zd-wallet-stat-primary':'')+'"><b>'+money(value)+'</b><span>'+label+'</span></div>').join("");
      const requestRows=Array.isArray(data.requests)?data.requests:[];
      requests.innerHTML=requestRows.length?requestRows.map(row=>{
        const status=row.status==="approved"?driverLabel("approvedRequest"):row.status==="rejected"?driverLabel("rejectedRequest"):driverLabel("pendingRequest");
        return '<div class="zd-wallet-row zd-wallet-request-row"><span>'+status+'<br><small>'+new Date(row.created_at).toLocaleDateString(currentDriverLanguage())+'</small></span><b>'+money(row.amount_mad)+'</b></div>';
      }).join(""):'<div class="zd-wallet-empty">'+driverLabel("noRequests")+'</div>';
    } catch(error) {
      stats.innerHTML='<div class="zd-wallet-empty">'+driverLabel("walletError")+'</div>';
      requests.innerHTML='<div class="zd-wallet-empty">'+driverLabel("walletError")+'</div>';
      console.warn("Zinrom driver wallet summary:",error);
      return;
    }
    try {
      const rows=await window.bellaDataRequest("/driver_earnings_ledger?select=id,amount_mad,movement_type,reason,created_at&order=created_at.desc&limit=12");
      const typeLabel=type=>type==="delivery_commission"?driverLabel("historyType"):type==="cash_withdrawal"?driverLabel("withdrawalType"):type==="store_credit_conversion"?driverLabel("storeCreditType"):driverLabel("adjustmentType");
      movements.innerHTML=Array.isArray(rows)&&rows.length?rows.map(row=>'<div class="zd-wallet-row zd-wallet-movement"><span>'+typeLabel(row.movement_type)+'<small>'+(row.created_at?new Date(row.created_at).toLocaleDateString(currentDriverLanguage()):"—")+'</small></span><b>'+(Number(row.amount_mad)>0?"+":"")+money(row.amount_mad)+'</b></div>').join(""):'<div class="zd-wallet-empty">'+driverLabel("noMovements")+'</div>';
    } catch(error) {
      movements.innerHTML='<div class="zd-wallet-empty">'+driverLabel("noMovements")+'</div>';
      console.warn("Zinrom driver movement history:",error);
    }
  };
  function showZinromDriverConfirmation(message, customerName, orderCount) {
    return new Promise(resolve => {
      if (!document.getElementById("zd-confirmation-styles")) {
        const style = document.createElement("style");
        style.id = "zd-confirmation-styles";
        style.textContent = `
          .zd-confirm-overlay{position:fixed;inset:0;z-index:100500;display:grid;place-items:center;padding:20px;background:rgba(24,43,49,.42);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
          .zd-confirm-dialog{width:min(100%,390px);padding:22px;border:1px solid #dce9e5;border-radius:20px;background:linear-gradient(160deg,#fff 0%,#f5faf7 100%);box-shadow:0 22px 65px rgba(20,47,45,.22);color:#263f3a;font-family:inherit}
          .zd-confirm-mark{width:42px;height:42px;display:grid;place-items:center;margin-bottom:14px;border-radius:14px;background:#e3f1e9;color:#39775c;font-size:21px;font-weight:800}
          .zd-confirm-dialog h3{margin:0 0 9px;color:#234b40;font-size:18px;font-weight:800}
          .zd-confirm-message{margin:0;color:#536b63;font-size:14px;line-height:1.6}
          .zd-confirm-customer{margin-top:14px;padding:11px 12px;border:1px solid #e0ebe4;border-radius:12px;background:#f0f6f1;color:#355b4b;font-size:13px;font-weight:700;line-height:1.5}
          .zd-confirm-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:20px}
          .zd-confirm-actions button{min-height:44px;border-radius:11px;padding:10px 12px;font:inherit;font-size:13px;font-weight:750;cursor:pointer}
          .zd-confirm-cancel{border:1px solid #d7e2dc;background:#fff;color:#53665e}
          .zd-confirm-accept{border:1px solid #397b61;background:#397b61;color:#fff;box-shadow:0 4px 10px rgba(57,123,97,.16)}
          .zd-confirm-actions button:focus-visible{outline:3px solid #9ac9ae;outline-offset:2px}
          @media(prefers-reduced-motion:no-preference){.zd-confirm-dialog{animation:zdConfirmIn .16s ease-out}@keyframes zdConfirmIn{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}}
        `;
        document.head.appendChild(style);
      }
      const overlay = document.createElement("div");
      overlay.className = "zd-confirm-overlay";
      const dialog = document.createElement("section");
      dialog.className = "zd-confirm-dialog";
      dialog.setAttribute("role", "alertdialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", "zd-confirm-title");
      dialog.setAttribute("aria-describedby", "zd-confirm-message");
      const mark = document.createElement("div");
      mark.className = "zd-confirm-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "✓";
      const title = document.createElement("h3");
      title.id = "zd-confirm-title";
      title.textContent = t("Confirmación", "Confirmation", "Confirmation", "تأكيد");
      const copy = document.createElement("p");
      copy.className = "zd-confirm-message";
      copy.id = "zd-confirm-message";
      copy.textContent = message;
      const detail = document.createElement("div");
      detail.className = "zd-confirm-customer";
      detail.textContent = customerName + " · " + orderCount + " " + (orderCount === 1 ? t("pedido", "commande", "order", "طلب") : t("pedidos", "commandes", "orders", "طلبات"));
      const actions = document.createElement("div");
      actions.className = "zd-confirm-actions";
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "zd-confirm-cancel";
      cancel.textContent = t("Cancelar", "Annuler", "Cancel", "إلغاء");
      const accept = document.createElement("button");
      accept.type = "button";
      accept.className = "zd-confirm-accept";
      accept.textContent = t("Sí, confirmar", "Oui, confirmer", "Yes, confirm", "نعم، تأكيد");
      actions.append(cancel, accept);
      dialog.append(mark, title, copy, detail, actions);
      overlay.appendChild(dialog);
      document.body.appendChild(overlay);
      const finish = value => {
        document.removeEventListener("keydown", onKeyDown);
        overlay.remove();
        resolve(value);
      };
      const onKeyDown = event => {
        if (event.key === "Escape") finish(false);
        if (event.key === "Enter") finish(true);
      };
      cancel.addEventListener("click", () => finish(false));
      accept.addEventListener("click", () => finish(true));
      document.addEventListener("keydown", onKeyDown);
      accept.focus();
    });
  }
  window.confirmZinromDriverCustomerAction = async function(group,action,button) {
    if(!window.bellaIsDriver||!group||!["departure","delivery"].includes(action)) return;
    const eligible=group.orders.filter(o=>action==="departure"?["pending","confirmed","preparing"].includes(String(o.status||"").toLowerCase()):["shipped","arrived"].includes(String(o.status||"").toLowerCase()));
    if(!eligible.length) return;
    const customerName=group.orders[0].customer_name||driverLabel("customer");
    const prompt=action==="departure"?driverLabel("confirmDeparture"):driverLabel("confirmDelivery");
    if(!await showZinromDriverConfirmation(prompt,customerName,eligible.length)) return;
    if(button)button.disabled=true;
    try {
      const body={p_customer_id:group.customerId,p_customer_email:group.email,p_order_id:eligible[0].id};
      const endpoint=action==="departure"?"/rpc/bella_rose_driver_start_customer_deliveries":"/rpc/bella_rose_driver_complete_customer_deliveries";
      await window.bellaDataRequest(endpoint,{method:"POST",body});
      await window.loadZinromDriverOrders();
      if(action==="delivery") await window.loadZinromDriverWallet();
      window.showCartAddedToast?.(action==="departure"?driverLabel("departureDone"):driverLabel("done"));
    } catch(error) {
      if(button)button.disabled=false;
      window.alert("No se pudo confirmar: "+(error.message||String(error)));
    }
  };
  // El panel de repartidor pertenece exclusivamente a la sección "Tú".
  // La tienda, el catálogo, las categorías y la cesta permanecen normales.
  const originalOpenAccount = window.openAccount;
  if (typeof originalOpenAccount === "function") {
    window.openAccount = async function(...args) {
      const result = await originalOpenAccount.apply(this,args);
      if (window.bellaIsDriver && window.bellaCurrentUser?.id) {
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
    let payoutRows = [];
    try { const result = await window.bellaDataRequest("/rpc/bella_rose_admin_list_driver_payout_requests",{method:"POST",body:{}}); payoutRows = Array.isArray(result) ? result : []; }
    catch(error) { console.warn("No se pudieron cargar solicitudes de retirada:",error); }
    let currentCommission = 0;
    try { currentCommission = Number(await window.bellaDataRequest("/rpc/bella_rose_admin_get_driver_commission",{method:"POST",body:{}})) || 0; }
    catch (error) { console.warn("No se pudo leer la comisión de repartidores:",error); }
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
        .zd-payout-confirm-backdrop{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:18px;background:rgba(20,34,39,.48);backdrop-filter:blur(5px)}
        .zd-payout-confirm{width:min(100%,420px);box-sizing:border-box;padding:25px 22px 20px;border:1px solid #dce9e4;border-radius:20px;background:linear-gradient(160deg,#fff 0%,#f5faf7 100%);box-shadow:0 22px 70px rgba(15,40,35,.24);color:#263c36;text-align:center}
        .zd-payout-confirm-icon{width:52px;height:52px;margin:0 auto 13px;display:grid;place-items:center;border-radius:16px;background:#e3f3e9;color:#23754b;font-size:25px;font-weight:800}
        .zd-payout-confirm h3{margin:0 0 8px;color:#24483b;font-size:19px}
        .zd-payout-confirm p{margin:0;color:#64766e;font-size:13px;line-height:1.6}
        .zd-payout-confirm-actions{display:flex;gap:10px;margin-top:22px}
        .zd-payout-confirm-actions button{flex:1;min-height:44px;border-radius:11px;padding:10px 14px;font:inherit;font-size:13px;font-weight:750;cursor:pointer}
        .zd-payout-confirm-cancel{border:1px solid #d8e3de;background:#fff;color:#52665d}
        .zd-payout-confirm-accept{border:1px solid #23754b;background:linear-gradient(135deg,#2e9160,#216e4a);color:#fff;box-shadow:0 4px 12px rgba(35,117,75,.2)}
        .zd-payout-confirm-actions button:focus-visible{outline:3px solid #9bcbb0;outline-offset:3px}
        @media(max-width:420px){.zd-payout-confirm{padding:22px 17px 17px}.zd-payout-confirm-actions{flex-direction:column-reverse}}

        #adminContent .zd-admin-group{margin:13px 0;border:1px solid #dce7e1;border-radius:16px;background:linear-gradient(155deg,#fff 0%,#f7faf8 100%);box-shadow:0 6px 20px rgba(31,65,49,.055);overflow:hidden}
        #adminContent .zd-admin-group>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 18px;color:#29463a;font-weight:750}
        #adminContent .zd-admin-group>summary::-webkit-details-marker{display:none}
        #adminContent .zd-admin-group>summary:after{content:"＋";flex:0 0 28px;width:28px;height:28px;display:grid;place-items:center;border-radius:9px;background:#e9f3ed;color:#32734f;font-size:18px}
        #adminContent .zd-admin-group[open]>summary:after{content:"−"}
        #adminContent .zd-admin-group>summary:focus-visible,#adminContent .zd-payout-row>summary:focus-visible{outline:3px solid #a6cfb5;outline-offset:-3px}
        #adminContent .zd-admin-group-body{padding:0 16px 16px;border-top:1px solid #e8efeb}
        #adminContent .zd-admin-group-body>.zd-intro{margin:12px 0}
        #adminContent .zd-payout-row{margin:10px 0;border:1px solid #e2ebe5;border-radius:13px;background:#fff;overflow:hidden}
        #adminContent .zd-payout-row>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 14px;padding:13px 14px}
        #adminContent .zd-payout-row>summary::-webkit-details-marker{display:none}
        #adminContent .zd-payout-person{min-width:0;display:flex;flex-direction:column;gap:3px}
        #adminContent .zd-payout-person strong{color:#29463a;font-size:13px;overflow-wrap:anywhere}
        #adminContent .zd-payout-person small{color:#718078;font-size:12px;overflow-wrap:anywhere}
        #adminContent .zd-payout-amount{color:#24734a;font-size:15px;font-weight:800;white-space:nowrap}
        #adminContent .zd-payout-details{padding:13px 14px 15px;border-top:1px solid #edf2ee;color:#50645a;font-size:13px;line-height:1.8;overflow-wrap:anywhere}
        #adminContent .zd-payout-details strong{color:#314b3e}
        #adminContent .zd-payout-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:13px}
        #adminContent .zd-payout-actions .zd-submit{width:auto}
        @media(max-width:560px){#adminContent .zd-admin-group>summary{padding:15px 13px}#adminContent .zd-admin-group-body{padding:0 11px 12px}#adminContent .zd-payout-row>summary{padding:12px 11px}#adminContent .zd-payout-actions{flex-direction:column}#adminContent .zd-payout-actions button{width:100%}}
        @media(max-width:560px){#adminContent .zd-panel{padding:14px}#adminContent .zd-form{align-items:stretch;gap:10px}#adminContent .zd-field{flex-basis:100%}#adminContent .zd-submit{width:100%}}
      `;
      document.head.appendChild(style);
    }
    const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    const rows = driverRows.map(d => { const state = d.access_status || (d.is_active ? "active" : "disabled"); const label = state === "active" ? "Activo" : state === "paused" ? "Pausado" : "Desactivado"; const actions = state === "active" ? '<button class="admin-action" data-user="' + d.user_id + '" data-status="paused">Pausar</button> <button class="admin-action" data-user="' + d.user_id + '" data-status="disabled">Desactivar</button>' : state === "paused" ? '<button class="admin-action" data-user="' + d.user_id + '" data-status="active">Reanudar</button> <button class="admin-action" data-user="' + d.user_id + '" data-status="disabled">Desactivar</button>' : '<button class="admin-action" data-user="' + d.user_id + '" data-status="active">Reactivar</button>'; return '<tr><td>' + safe(d.display_name || "—") + '<br><small>' + safe(d.email || "") + '</small></td><td>' + label + '</td><td>' + actions + '</td></tr>'; }).join("");
    const payoutCards = payoutRows.length ? payoutRows.map(r=>{
      const details=r.payout_details||{};
      const method=r.payout_method==="cash_plus"?"Cash Plus":r.payout_method==="wafacash"?"Wafacash":"Transferencia bancaria";
      const status=r.status==="pending"?"Pendiente":r.status==="approved"?"Aprobada":"Rechazada";
      const actions=r.status==="pending"?'<div class="zd-payout-actions"><button type="button" class="zd-submit" data-payout-action="approve" data-payout-id="'+safe(r.request_id)+'">Aprobar y abonar</button><button type="button" class="admin-action" data-payout-action="reject" data-payout-id="'+safe(r.request_id)+'">Rechazar</button></div>':"";
      const paymentInfo=r.payout_method==="bank_transfer"
        ? '<div><strong>Banco:</strong> '+safe(details.bank_name||details.bank_code||"—")+'</div><div><strong>Titular:</strong> '+safe(details.account_holder_name||"—")+'</div><div><strong>'+(details.rib?"RIB":"Número de cuenta")+' :</strong> '+safe(details.rib||details.account_number||"—")+'</div><div><strong>Datos confirmados:</strong> '+(details.data_confirmed?"Sí":"No")+'</div>'
        : '<div><strong>Beneficiario:</strong> '+safe(details.recipient_name||"—")+'</div><div><strong>Teléfono:</strong> '+safe(details.phone_or_account||"—")+'</div><div><strong>Documento:</strong> '+safe(details.identity_document||"No indicado")+'</div>';
      return '<details class="zd-payout-row"><summary><span class="zd-payout-person"><strong>'+safe(r.driver_name||"Repartidor")+'</strong><small>'+safe(r.driver_email||"") + '</small></span><strong class="zd-payout-amount">'+safe(Number(r.amount_mad||0).toFixed(2))+' DH</strong></summary><div class="zd-payout-details"><div><strong>Importe:</strong> '+safe(Number(r.amount_mad||0).toFixed(2))+' DH</div><div><strong>Método de cobro:</strong> '+safe(method)+'</div><div><strong>Estado:</strong> '+safe(status)+'</div>'+paymentInfo+'<div><strong>Solicitud:</strong> '+safe(r.created_at?new Date(r.created_at).toLocaleString("es-ES"):"—")+'</div>'+(r.admin_reason?'<div><strong>Nota:</strong> '+safe(r.admin_reason)+'</div>':"")+actions+'</div></details>';
    }).join(""):'<p class="admin-note">No hay solicitudes de retirada.</p>';
    area.innerHTML =
      '<h3>Gestión de repartidores</h3>' +
      '<details class="zd-admin-group"><summary><span>Solicitudes de retirada</span><span style="font-size:12px;color:#718078;font-weight:600">'+payoutRows.length+' solicitudes</span></summary><div class="zd-admin-group-body"><p class="zd-intro">Selecciona una solicitud para consultar todos los datos de cobro y gestionarla.</p>'+payoutCards+'</div></details>' +
      '<details class="zd-admin-group"><summary>Comisión por entrega</summary><div class="zd-admin-group-body"><p class="zd-intro">Importe que se abonará al repartidor por cada pedido que confirme como entregado. Los cambios solo afectan a entregas futuras.</p>' +
        '<form id="zinromDriverCommissionForm" class="zd-form">' +
          '<div class="zd-field"><label for="zinromDriverCommission">Comisión por pedido (DH)</label><input id="zinromDriverCommission" type="number" min="0" max="100000" step="0.01" required value="' + safe(currentCommission.toFixed(2)) + '"></div>' +
          '<button class="zd-submit" type="submit">Guardar comisión</button>' +
        '</form></div></details>' +
      '<details class="zd-admin-group"><summary>Añadir repartidor</summary><div class="zd-admin-group-body"><p class="zd-intro">Añade el acceso de una persona que ya tenga una cuenta registrada en Zinrom. Solo podrá consultar los pedidos que le asignes.</p>' +
        '<form id="zinromDriverAdminForm" class="zd-form">' +
          '<div class="zd-field"><label for="zinromDriverEmail">Correo electrónico</label><input id="zinromDriverEmail" type="email" required autocomplete="email" placeholder="repartidor@correo.com"></div>' +
          '<button class="zd-submit" type="submit"><span aria-hidden="true">＋</span><span>Guardar acceso</span></button>' +
        '</form></div></details>' +
      '<details class="zd-admin-group"><summary><span>Repartidores registrados</span><span style="font-size:12px;color:#718078;font-weight:600">'+driverRows.length+' repartidores</span></summary><div class="zd-admin-group-body">' +
      (rows ? '<div style="overflow-x:auto"><table class="admin-table"><thead><tr><th>Cuenta</th><th>Acceso</th><th>Acción</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="admin-note">Todavía no hay repartidores registrados.</p>')+'</div></details>';
    const confirmPayoutApproval = () => new Promise(resolve => {
      const overlay=document.createElement("div");
      overlay.className="zd-payout-confirm-backdrop";
      overlay.innerHTML='<section class="zd-payout-confirm" role="dialog" aria-modal="true" aria-labelledby="zdPayoutConfirmTitle"><div class="zd-payout-confirm-icon" aria-hidden="true">✓</div><h3 id="zdPayoutConfirmTitle">Aprobar y pagar</h3><p>¿Confirmas que deseas aprobar esta retirada y descontar el importe del monedero del repartidor?</p><div class="zd-payout-confirm-actions"><button type="button" class="zd-payout-confirm-cancel">Cancelar</button><button type="button" class="zd-payout-confirm-accept">Sí, aprobar y pagar</button></div></section>';
      const finish=value=>{overlay.remove();resolve(value);};
      overlay.addEventListener("click",event=>{if(event.target===overlay)finish(false);});
      overlay.querySelector(".zd-payout-confirm-cancel").addEventListener("click",()=>finish(false));
      overlay.querySelector(".zd-payout-confirm-accept").addEventListener("click",()=>finish(true));
      document.body.appendChild(overlay);
      overlay.querySelector(".zd-payout-confirm-cancel").focus();
    });
    area.querySelectorAll("button[data-payout-action]").forEach(button=>button.addEventListener("click",async()=>{
      const action=button.dataset.payoutAction;
      const reason=action==="reject"?window.prompt("Indica el motivo del rechazo (obligatorio):"):"";
      if(action==="reject"&&!reason?.trim())return;
      if(action==="approve"&&!(await confirmPayoutApproval()))return;
      button.disabled=true;
      try{
        await window.bellaDataRequest("/rpc/bella_rose_admin_process_driver_payout",{method:"POST",body:{p_request_id:button.dataset.payoutId,p_action:action,p_reason:reason||null}});
        window.showCartAddedToast?.(action==="approve"?"Retirada aprobada y abonada.":"Solicitud rechazada; saldo liberado.");
        await openAdminDrivers();
      }catch(error){button.disabled=false;alert("No se pudo procesar la solicitud: "+(error.message||String(error)));}
    }));
    area.querySelector("#zinromDriverCommissionForm").addEventListener("submit", async e => {
      e.preventDefault();
      const form=e.currentTarget, button=form.querySelector("button[type=submit]");
      const amount=Number(area.querySelector("#zinromDriverCommission").value);
      if (!Number.isFinite(amount) || amount<0 || amount>100000 || Math.round(amount*100)!==amount*100) {
        alert("Introduce una comisión válida en DH (máximo dos decimales)."); return;
      }
      button.disabled=true; button.textContent="Guardando…";
      try {
        await window.bellaDataRequest("/rpc/bella_rose_admin_set_driver_commission",{method:"POST",body:{p_commission_mad:amount}});
        window.showCartAddedToast?.("Comisión por entrega actualizada.");
        await openAdminDrivers();
      } catch(error) {
        button.disabled=false; button.textContent="Guardar comisión";
        alert("No se pudo guardar la comisión: "+(error.message||String(error)));
      }
    });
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
  // La barra inferior conserva la navegación normal de Zinrom.
  [["zinromGoHome"],["openZinromCategories"],["zinromOpenCart"]].forEach(([name])=>{
    const original=window[name];
    if(typeof original==="function"){
      window[name]=function(...args){
        window.closeDriverPanel();
        return original.apply(this,args);
      };
    }
  });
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
      if (tab === "drivers" && window.bellaIsAdmin) openAdminDrivers().catch(error => alert("No se pudo abrir la gestión de repartidores: " + (error.message || String(error))));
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