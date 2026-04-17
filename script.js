/**
 * jujubiju | script.js
 * Funcionalidades: scroll suave, navbar sticky,
 * validação de formulário, geração de link WhatsApp
 */

/* =============================================
   INICIALIZAÇÃO
============================================= */
document.addEventListener("DOMContentLoaded", () => {
  initAOS();
  initNavbar();
  initSmoothScroll();
  initFormMask();
  setMinDate();
});

/* =============================================
   AOS (Animações de scroll)
============================================= */
function initAOS() {
  AOS.init({
    duration: 800,
    easing: "ease-out-cubic",
    once: true,
    offset: 60,
  });
}

/* =============================================
   NAVBAR STICKY
============================================= */
function initNavbar() {
  const nav = document.getElementById("mainNav");

  const updateNav = () => {
    if (window.scrollY > 50) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", updateNav);
  updateNav();
}

/* =============================================
   SCROLL SUAVE (LINKS DE MENU)
============================================= */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;

      e.preventDefault();

      // Fecha o menu mobile se estiver aberto
      const navCollapse = document.getElementById("navMenu");
      const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
      if (bsCollapse) bsCollapse.hide();

      const offset = 80; // altura da navbar fixa
      const top =
        target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}

/* =============================================
   MÁSCARA DE TELEFONE
============================================= */
function initFormMask() {
  const phoneInput = document.getElementById("telefoneCliente");
  if (!phoneInput) return;

  phoneInput.addEventListener("input", () => {
    let v = phoneInput.value.replace(/\D/g, "");
    if (v.length > 11) v = v.slice(0, 11);

    if (v.length <= 10) {
      // (00) 0000-0000
      v = v
        .replace(/^(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4})(\d)/, "$1-$2");
    } else {
      // (00) 00000-0000
      v = v
        .replace(/^(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2");
    }

    phoneInput.value = v;
  });
}

/* =============================================
   DATA MÍNIMA (hoje)
============================================= */
function setMinDate() {
  const dateInput = document.getElementById("dataDesejada");
  if (!dateInput) return;

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  dateInput.min = `${yyyy}-${mm}-${dd}`;
}

/* =============================================
   VALIDAÇÃO E ENVIO PARA WHATSAPP
============================================= */
function enviarWhatsApp() {
  // Captura os valores
  const nome = document.getElementById("nomeCliente").value.trim();
  const telefone = document.getElementById("telefoneCliente").value.trim();
  const produto = document.getElementById("produtoInteresse").value;
  const data = document.getElementById("dataDesejada").value;
  const mensagem = document.getElementById("mensagemAdicional").value.trim();

  const errorEl = document.getElementById("formError");

  // ----- Validação -----
  const erros = [];

  if (!nome) erros.push("Por favor, informe seu nome.");
  if (!telefone || telefone.replace(/\D/g, "").length < 10)
    erros.push("Por favor, informe um telefone válido.");
  if (!produto) erros.push("Por favor, selecione um produto de interesse.");
  if (!data) erros.push("Por favor, escolha uma data desejada.");

  if (erros.length > 0) {
    errorEl.textContent = erros[0];
    errorEl.classList.remove("d-none");

    // Animação de shake
    errorEl.animate(
      [
        { transform: "translateX(-6px)" },
        { transform: "translateX(6px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 400, easing: "ease-out" }
    );

    errorEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }

  errorEl.classList.add("d-none");

  // ----- Formata a data para pt-BR -----
  const [ano, mes, dia] = data.split("-");
  const dataFormatada = `${dia}/${mes}/${ano}`;

  // ----- Monta a mensagem -----
  const textoMensagem = `Olá, meu nome é ${nome}.
Gostaria de agendar um atendimento.

🛍️ Produto de interesse: ${produto}
📅 Data desejada: ${dataFormatada}

📱 Telefone: ${telefone}${
    mensagem ? `\n\n💬 Mensagem adicional: ${mensagem}` : ""
  }

_(mensagem enviada pelo site jujubiju)_`;

  // ----- Número do WhatsApp (substitua pelo real) -----
  const numeroWhatsApp = "5583900000000";

  // ----- Gera o link com encodeURIComponent -----
  const linkWA = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(
    textoMensagem
  )}`;

  // ----- Feedback visual antes de redirecionar -----
  const btn = document.querySelector(".btn-whatsapp-submit");
  const originalHTML = btn.innerHTML;
  btn.innerHTML = '<i class="bi bi-check-circle me-2"></i>Redirecionando...';
  btn.style.background = "#20bf5a";
  btn.disabled = true;

  setTimeout(() => {
    window.open(linkWA, "_blank");

    // Restaura botão
    btn.innerHTML = originalHTML;
    btn.style.background = "";
    btn.disabled = false;

    // Limpa o formulário
    document.getElementById("nomeCliente").value = "";
    document.getElementById("telefoneCliente").value = "";
    document.getElementById("produtoInteresse").value = "";
    document.getElementById("dataDesejada").value = "";
    document.getElementById("mensagemAdicional").value = "";
  }, 800);
}

/* =============================================
   HIGHLIGHT DO LINK ATIVO NO MENU
   (baseado na seção visível)
============================================= */
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach((section) => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("active-nav");
    if (link.getAttribute("href") === `#${current}`) {
      link.classList.add("active-nav");
    }
  });
});

// Estilo do link ativo (injetado dinamicamente para não depender de CSS externo)
const styleActive = document.createElement("style");
styleActive.textContent = `.active-nav { color: var(--purple) !important; font-weight: 500 !important; }`;
document.head.appendChild(styleActive);
