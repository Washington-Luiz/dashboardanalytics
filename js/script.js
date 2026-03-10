// ============================
// Dados de exemplo do dashboard
// ============================

// Conjunto de dados mockados para cada período disponível no filtro.
// Em um cenário real, esses dados viriam de uma API.
const MOCK_DATA = {
  "7d": {
    labels: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    growth: [120, 138, 145, 152, 160, 174, 186],
    sales: [12_000, 13_500, 14_200, 15_000, 15_800, 16_500, 17_100],
    usersBySource: {
      labels: ["Orgânico", "Pago", "Referência", "Email"],
      values: [45, 28, 17, 10],
    },
    metrics: {
      activeUsers: 1860,
      newSignups: 240,
      monthlyRevenue: 17_100,
      growthRate: 12,
    },
    recentUsers: [
      { name: "Ana Souza", email: "ana.souza@example.com", createdAt: "03 Mar 2026" },
      { name: "Bruno Lima", email: "bruno.lima@example.com", createdAt: "03 Mar 2026" },
      { name: "Carla Mendes", email: "carla.mendes@example.com", createdAt: "02 Mar 2026" },
      { name: "Diego Moreira", email: "diego.moreira@example.com", createdAt: "02 Mar 2026" },
      { name: "Fernanda Alves", email: "fernanda.alves@example.com", createdAt: "01 Mar 2026" },
    ],
  },
  "30d": {
    labels: ["Semana 1", "Semana 2", "Semana 3", "Semana 4"],
    growth: [3100, 3450, 3720, 4100],
    sales: [62_000, 70_500, 72_300, 80_100],
    usersBySource: {
      labels: ["Orgânico", "Pago", "Referência", "Email"],
      values: [52, 26, 12, 10],
    },
    metrics: {
      activeUsers: 4_100,
      newSignups: 960,
      monthlyRevenue: 80_100,
      growthRate: 18,
    },
    recentUsers: [
      { name: "Gustavo Rocha", email: "gustavo.rocha@example.com", createdAt: "28 Fev 2026" },
      { name: "Helena Silva", email: "helena.silva@example.com", createdAt: "26 Fev 2026" },
      { name: "Igor Santos", email: "igor.santos@example.com", createdAt: "24 Fev 2026" },
      { name: "Julia Pereira", email: "julia.pereira@example.com", createdAt: "22 Fev 2026" },
      { name: "Lucas Ferreira", email: "lucas.ferreira@example.com", createdAt: "20 Fev 2026" },
    ],
  },
  "1y": {
    labels: [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ],
    growth: [900, 1240, 1510, 1740, 1930, 2150, 2380, 2620, 2870, 3150, 3420, 3750],
    sales: [
      45_000, 52_000, 61_200, 64_500, 70_100, 73_800,
      80_400, 86_200, 91_300, 98_500, 103_700, 110_200,
    ],
    usersBySource: {
      labels: ["Orgânico", "Pago", "Referência", "Email"],
      values: [58, 22, 10, 10],
    },
    metrics: {
      activeUsers: 3_750,
      newSignups: 12_400,
      monthlyRevenue: 110_200,
      growthRate: 26,
    },
    recentUsers: [
      { name: "Mariana Costa", email: "mariana.costa@example.com", createdAt: "12 Jan 2026" },
      { name: "Nicolas Lopes", email: "nicolas.lopes@example.com", createdAt: "03 Jan 2026" },
      { name: "Olivia Ramos", email: "olivia.ramos@example.com", createdAt: "20 Dez 2025" },
      { name: "Paulo Oliveira", email: "paulo.oliveira@example.com", createdAt: "11 Dez 2025" },
      { name: "Raquel Dias", email: "raquel.dias@example.com", createdAt: "02 Dez 2025" },
    ],
  },
};

// ============================
// Seletores de elementos
// ============================

const body = document.body;
const periodFilter = document.querySelector("#periodFilter");
const themeToggle = document.querySelector("#themeToggle");

// Elementos de métricas
const activeUsersValueEl = document.querySelector("#activeUsersValue");
const newSignupsValueEl = document.querySelector("#newSignupsValue");
const monthlyRevenueValueEl = document.querySelector("#monthlyRevenueValue");
const growthRateValueEl = document.querySelector("#growthRateValue");

// Corpo da tabela de usuários recentes
const recentUsersTableBody = document.querySelector("#recentUsersTableBody");

// Referências para instâncias dos gráficos Chart.js
let growthLineChart;
let salesBarChart;
let usersPieChart;

// ============================
// Utilitários
// ============================

/**
 * Exibe uma notificação (toast) ao entrar na página.
 * Aviso: este dashboard usa dados fictícios e é apenas para visualização.
 */
function showDemoNotice() {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");

  toast.innerHTML = `
    <div class="toast__inner">
      <div class="toast__icon" aria-hidden="true">ℹ️</div>
      <div>
        <p class="toast__title">Aviso</p>
        <p class="toast__message">
          Os dados exibidos neste dashboard são <strong>fictícios</strong> e o site está
          <strong>limitado apenas para visualização</strong>.
        </p>
      </div>
      <button class="toast__close" type="button" aria-label="Fechar aviso">
        Fechar
      </button>
    </div>
  `;

  const closeButton = toast.querySelector(".toast__close");
  closeButton.addEventListener("click", () => {
    toast.classList.remove("toast--show");
    window.setTimeout(() => toast.remove(), 240);
  });

  document.body.appendChild(toast);

  // Garante animação suave após inserir no DOM.
  window.requestAnimationFrame(() => {
    toast.classList.add("toast--show");
  });
}

/**
 * Formata um número em formato de moeda brasileiro.
 */
function formatCurrency(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

/**
 * Formata um número com separador de milhar.
 */
function formatNumber(value) {
  return value.toLocaleString("pt-BR");
}

/**
 * Atualiza os cards de métricas com base nos dados do período.
 */
function updateMetricCards(metrics) {
  activeUsersValueEl.textContent = formatNumber(metrics.activeUsers);
  newSignupsValueEl.textContent = formatNumber(metrics.newSignups);
  monthlyRevenueValueEl.textContent = formatCurrency(metrics.monthlyRevenue);
  growthRateValueEl.textContent = `${metrics.growthRate}%`;
}

/**
 * Preenche a tabela de usuários recentes com base nos dados do período.
 */
function renderRecentUsersTable(recentUsers) {
  recentUsersTableBody.innerHTML = "";

  recentUsers.forEach((user) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.createdAt}</td>
    `;

    recentUsersTableBody.appendChild(tr);
  });
}

// ============================
// Configuração dos gráficos
// ============================

/**
 * Cria ou atualiza o gráfico de linha de crescimento mensal.
 */
function renderGrowthLineChart(labels, data) {
  const ctx = document.getElementById("growthLineChart");

  if (growthLineChart) {
    growthLineChart.destroy();
  }

  growthLineChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Usuários ativos",
          data,
          tension: 0.35,
          borderColor: "rgba(79, 70, 229, 1)",
          backgroundColor: "rgba(79, 70, 229, 0.15)",
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 5,
          pointBackgroundColor: "rgba(79, 70, 229, 1)",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          labels: {
            usePointStyle: true,
            boxWidth: 8,
          },
        },
        tooltip: {
          mode: "index",
          intersect: false,
        },
      },
      interaction: {
        mode: "index",
        intersect: false,
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
        },
        y: {
          ticks: {
            callback: (value) => formatNumber(value),
          },
          grid: {
            color: "rgba(148, 163, 184, 0.25)",
          },
        },
      },
      animation: {
        duration: 600,
        easing: "easeOutQuart",
      },
    },
  });
}

/**
 * Cria ou atualiza o gráfico de barras de vendas por mês.
 */
function renderSalesBarChart(labels, data) {
  const ctx = document.getElementById("salesBarChart");

  if (salesBarChart) {
    salesBarChart.destroy();
  }

  salesBarChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Receita (R$)",
          data,
          backgroundColor: [
            "rgba(79, 70, 229, 0.85)",
            "rgba(59, 130, 246, 0.85)",
            "rgba(14, 116, 144, 0.85)",
            "rgba(8, 47, 73, 0.9)",
            "rgba(99, 102, 241, 0.9)",
            "rgba(129, 140, 248, 0.9)",
          ],
          borderRadius: 12,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
        },
        tooltip: {
          callbacks: {
            label(context) {
              const value = context.raw || 0;
              return ` ${formatCurrency(value)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
        },
        y: {
          ticks: {
            callback: (value) => formatCurrency(value),
          },
          grid: {
            color: "rgba(148, 163, 184, 0.25)",
          },
        },
      },
      animation: {
        duration: 650,
        easing: "easeOutQuart",
      },
    },
  });
}

/**
 * Cria ou atualiza o gráfico de pizza de origem dos usuários.
 */
function renderUsersPieChart(labels, data) {
  const ctx = document.getElementById("usersPieChart");

  if (usersPieChart) {
    usersPieChart.destroy();
  }

  usersPieChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          label: "Origem dos usuários",
          data,
          backgroundColor: [
            "rgba(79, 70, 229, 0.9)",
            "rgba(59, 130, 246, 0.9)",
            "rgba(16, 185, 129, 0.9)",
            "rgba(249, 115, 22, 0.9)",
          ],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            usePointStyle: true,
            boxWidth: 10,
          },
        },
        tooltip: {
          callbacks: {
            label(context) {
              const label = context.label || "";
              const value = context.raw || 0;
              const total = context.dataset.data.reduce(
                (sum, v) => sum + Number(v || 0),
                0
              );
              const percent = total ? ((value / total) * 100).toFixed(1) : 0;
              return ` ${label}: ${percent}%`;
            },
          },
        },
      },
      animation: {
        duration: 700,
        easing: "easeOutQuart",
      },
    },
  });
}

/**
 * Atualiza todos os gráficos para um período específico.
 */
function updateChartsForPeriod(periodKey) {
  const data = MOCK_DATA[periodKey];
  if (!data) return;

  renderGrowthLineChart(data.labels, data.growth);
  renderSalesBarChart(data.labels, data.sales);
  renderUsersPieChart(
    data.usersBySource.labels,
    data.usersBySource.values
  );
}

// ============================
// Tema claro/escuro
// ============================

const THEME_STORAGE_KEY = "analytics_dashboard_theme";

/**
 * Aplica o tema salvo no localStorage ou o tema padrão (claro).
 */
function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
    body.classList.remove("theme-light");
    body.classList.add("theme-dark");
  } else {
    body.classList.remove("theme-dark");
    body.classList.add("theme-light");
  }
}

/**
 * Alterna entre tema claro e escuro.
 */
function toggleTheme() {
  const isDark = body.classList.contains("theme-dark");

  if (isDark) {
    body.classList.remove("theme-dark");
    body.classList.add("theme-light");
    localStorage.setItem(THEME_STORAGE_KEY, "light");
  } else {
    body.classList.remove("theme-light");
    body.classList.add("theme-dark");
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
  }
}

// ============================
// Filtro de período
// ============================

/**
 * Atualiza os estilos visuais dos botões do filtro de período.
 */
function setActivePeriodButton(selectedButton) {
  const buttons = periodFilter.querySelectorAll(".period-filter__btn");
  buttons.forEach((btn) => btn.classList.remove("period-filter__btn--active"));
  selectedButton.classList.add("period-filter__btn--active");
}

/**
 * Manipula a troca de período:
 * - Atualiza métricas
 * - Atualiza gráficos
 * - Atualiza tabela de usuários recentes
 */
function handlePeriodChange(periodKey, buttonEl) {
  const data = MOCK_DATA[periodKey];
  if (!data) return;

  setActivePeriodButton(buttonEl);
  updateMetricCards(data.metrics);
  updateChartsForPeriod(periodKey);
  renderRecentUsersTable(data.recentUsers);
}

// ============================
// Inicialização
// ============================

document.addEventListener("DOMContentLoaded", () => {
  // Inicializa tema
  initTheme();

  // Notificação ao entrar na página
  showDemoNotice();

  // Evento de clique no botão de tema
  themeToggle.addEventListener("click", toggleTheme);

  // Define período inicial (7 dias) ao carregar
  const defaultPeriod = "7d";
  const defaultData = MOCK_DATA[defaultPeriod];

  if (defaultData) {
    updateMetricCards(defaultData.metrics);
    updateChartsForPeriod(defaultPeriod);
    renderRecentUsersTable(defaultData.recentUsers);
  }

  // Eventos para o filtro de período
  periodFilter.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const period = target.dataset.period;

    if (!period) return;

    handlePeriodChange(period, target);
  });
});

