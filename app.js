let shipmentsData = [
  { id: "NY-103", origin: "New York", dest: "Los Angeles", carrier: "LogiFlow Express", priority: "High", status: "In Transit", progress: 68, temp: 4.2, humidity: 45, battery: 94 },
  { id: "TX-204", origin: "Houston", dest: "Chicago", carrier: "DHL Global", priority: "High", status: "Delayed", progress: 42, temp: 22.5, humidity: 82, battery: 71 },
  { id: "SEA-402", origin: "Seattle", dest: "Miami", carrier: "FedEx Cargo", priority: "Medium", status: "In Transit", progress: 89, temp: 5.1, humidity: 50, battery: 85 },
  { id: "MIA-711", origin: "Miami", dest: "New York", carrier: "LogiFlow Express", priority: "Low", status: "Delivered", progress: 100, temp: 6.0, humidity: 52, battery: 100 },
  { id: "CHI-509", origin: "Chicago", dest: "Houston", carrier: "FedEx Cargo", priority: "Medium", status: "In Transit", progress: 15, temp: 3.8, humidity: 41, battery: 98 },
  { id: "LA-902", origin: "Los Angeles", dest: "Seattle", carrier: "DHL Global", priority: "Low", status: "Delivered", progress: 100, temp: 5.5, humidity: 48, battery: 100 }
];

const inventoryAlerts = [
  { item: "Lithium Battery Cells", status: "Critical Low", level: "12%", qtyNeeded: "+4,500 units", statusClass: "red" },
  { item: "Biodegradable Packing Pellets", status: "Reorder Threshold", level: "24%", qtyNeeded: "+12,000 lbs", statusClass: "orange" },
  { item: "RFID Tracking Tags", status: "Reorder Threshold", level: "31%", qtyNeeded: "+8,000 units", statusClass: "orange" }
];

let activeFilter = 'all';
let searchFilter = '';
let isListening = false;
let recognition;
let speechBubbleText;
let synth;
let operationsChart;
let forecastChart;

document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons();
  synth = window.speechSynthesis;
  speechBubbleText = document.getElementById("speech-text");
  
  renderShipments();
  renderInventoryAlerts();
  initCharts();
  setupNavigation();
  setupEventListeners();
  setupVoiceRecognition();
  startRealTimeUpdates();
  
  setTimeout(() => {
    speak("LogiFlow Operational Dashboard initialized. How can I assist you today?");
  }, 1000);
});

function renderShipments() {
  const tableBody = document.getElementById("shipments-table-body");
  const expandedBody = document.getElementById("expanded-shipments-body");
  if (!tableBody) return;
  tableBody.innerHTML = "";
  if (expandedBody) expandedBody.innerHTML = "";
  
  const filtered = shipmentsData.filter(shipment => {
    const matchesSearch = 
      shipment.id.toLowerCase().includes(searchFilter.toLowerCase()) ||
      shipment.origin.toLowerCase().includes(searchFilter.toLowerCase()) ||
      shipment.dest.toLowerCase().includes(searchFilter.toLowerCase()) ||
      shipment.carrier.toLowerCase().includes(searchFilter.toLowerCase());
      
    if (activeFilter === 'all') return matchesSearch;
    if (activeFilter === 'transit') return matchesSearch && shipment.status === 'In Transit';
    if (activeFilter === 'delayed') return matchesSearch && shipment.status === 'Delayed';
    if (activeFilter === 'delivered') return matchesSearch && shipment.status === 'Delivered';
    return matchesSearch;
  });
  
  filtered.forEach(ship => {
    const row = document.createElement("tr");
    row.id = `row-${ship.id}`;
    
    let statusClass = "badge-transit";
    if (ship.status === "Delayed") statusClass = "badge-delayed";
    if (ship.status === "Delivered") statusClass = "badge-delivered";
    
    let priorityClass = "badge-med";
    if (ship.priority === "High") priorityClass = "badge-high";
    if (ship.priority === "Low") priorityClass = "badge-low";
    
    row.innerHTML = `
      <td style="font-weight: 700;">${ship.id}</td>
      <td>${ship.origin}</td>
      <td>${ship.dest}</td>
      <td>${ship.carrier}</td>
      <td><span class="badge ${priorityClass}">${ship.priority}</span></td>
      <td><span class="badge ${statusClass}">${ship.status}</span></td>
      <td>
        <div class="route-progress-wrapper">
          <div class="progress-container" style="flex-grow:1;">
            <div class="progress-bar green" style="width: ${ship.progress}%; background: ${ship.status === 'Delayed' ? 'var(--danger-color)' : 'var(--success-color)'};"></div>
          </div>
          <span class="pct-text">${ship.progress}%</span>
        </div>
      </td>
    `;
    tableBody.appendChild(row);

    if (expandedBody) {
      const expRow = document.createElement("tr");
      expRow.innerHTML = `
        <td style="font-weight: 700;">${ship.id}</td>
        <td>${ship.origin}</td>
        <td>${ship.dest}</td>
        <td>${ship.carrier}</td>
        <td>${ship.temp}°C</td>
        <td>${ship.humidity}%</td>
        <td>${ship.battery}%</td>
        <td><span class="badge ${priorityClass}">${ship.priority}</span></td>
        <td><span class="badge ${statusClass}">${ship.status}</span></td>
      `;
      expandedBody.appendChild(expRow);
    }
  });

  updateMapHighlight();
}

function renderInventoryAlerts() {
  const alertsContainer = document.getElementById("inventory-alerts");
  if (!alertsContainer) return;
  alertsContainer.innerHTML = "";
  
  inventoryAlerts.forEach(alert => {
    const alertItem = document.createElement("div");
    alertItem.className = "inventory-alert-item";
    alertItem.innerHTML = `
      <div class="alert-circle ${alert.statusClass}">
        <i data-lucide="alert-circle"></i>
      </div>
      <div class="alert-item-details">
        <h5>${alert.item}</h5>
        <p>${alert.status} - Inventory at ${alert.level}</p>
      </div>
      <div class="alert-action-qty">${alert.qtyNeeded}</div>
    `;
    alertsContainer.appendChild(alertItem);
  });
  lucide.createIcons();
}

function updateMapHighlight() {
  const txShipment = shipmentsData.find(s => s.id === "TX-204");
  const truckMarker = document.getElementById("truck-tx-chi");
  if (truckMarker && txShipment) {
    const innerCircle = truckMarker.querySelector("circle");
    if (txShipment.status === "Delayed") {
      innerCircle.setAttribute("fill", "var(--danger-color)");
    } else {
      innerCircle.setAttribute("fill", "var(--primary-color)");
    }
  }
}

function initCharts() {
  const opsCtx = document.getElementById('liveOperationsChart').getContext('2d');
  operationsChart = new Chart(opsCtx, {
    type: 'line',
    data: {
      labels: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00'],
      datasets: [
        {
          label: 'On-Time Deliveries',
          data: [92, 91, 95, 94, 94.8, 94.8],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.3,
          fill: true,
          borderWidth: 3
        },
        {
          label: 'Dispatched Ships',
          data: [120, 125, 131, 138, 140, 142],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.05)',
          tension: 0.3,
          borderWidth: 2,
          borderDash: [5, 5]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#9ca3af', font: { family: 'Plus Jakarta Sans' } } } },
      scales: {
        x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af' } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af' } }
      }
    }
  });

  const forecastCtx = document.getElementById('inventoryForecastChart');
  if (forecastCtx) {
    forecastChart = new Chart(forecastCtx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['June', 'July', 'August', 'September', 'October', 'November'],
        datasets: [{
          label: 'Predicted Demand Index (Units)',
          data: [4200, 5800, 6100, 4800, 7200, 9500],
          backgroundColor: 'rgba(139, 92, 246, 0.6)',
          borderColor: '#8b5cf6',
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#9ca3af' } } },
        scales: {
          x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af' } },
          y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af' } }
        }
      }
    });
  }
}

function setupNavigation() {
  const sections = {
    dashboard: document.getElementById("section-dashboard"),
    shipments: document.getElementById("section-shipments-full"),
    inventory: document.getElementById("section-inventory")
  };
  const navItems = {
    dashboard: document.getElementById("nav-dashboard"),
    shipments: document.getElementById("nav-shipments"),
    inventory: document.getElementById("nav-inventory"),
    analytics: document.getElementById("nav-analytics")
  };

  function activateSection(targetKey) {
    Object.values(navItems).forEach(item => { if(item) item.classList.remove("active"); });
    Object.values(sections).forEach(sect => { if(sect) sect.classList.add("hidden"); });

    if (targetKey === 'analytics') {
      navItems.analytics.classList.add("active");
      sections.dashboard.classList.remove("hidden");
      document.querySelector(".stats-overview-card").scrollIntoView({ behavior: 'smooth' });
    } else {
      navItems[targetKey].classList.add("active");
      sections[targetKey].classList.remove("hidden");
    }
  }

  navItems.dashboard.addEventListener("click", (e) => { e.preventDefault(); activateSection('dashboard'); });
  navItems.shipments.addEventListener("click", (e) => { e.preventDefault(); activateSection('shipments'); });
  navItems.inventory.addEventListener("click", (e) => { e.preventDefault(); activateSection('inventory'); });
  if(navItems.analytics) navItems.analytics.addEventListener("click", (e) => { e.preventDefault(); activateSection('analytics'); });
}

function setupEventListeners() {
  document.getElementById("global-search").addEventListener("input", (e) => {
    searchFilter = e.target.value;
    renderShipments();
  });

  const tabs = document.querySelectorAll(".filter-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      activeFilter = tab.getAttribute("data-filter");
      renderShipments();
    });
  });

  document.getElementById("btn-optimize-routes").addEventListener("click", optimizeRoutes);

  const modal = document.getElementById("add-shipment-modal");
  const addBtn = document.getElementById("btn-add-shipment");
  const closeBtn = document.getElementById("close-modal-btn");
  const cancelBtn = document.getElementById("btn-cancel-shipment");
  const form = document.getElementById("add-shipment-form");

  addBtn.addEventListener("click", () => modal.classList.add("open"));
  const closeModal = () => modal.classList.remove("open");
  closeBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("new-shipment-id").value.toUpperCase();
    const origin = document.getElementById("new-shipment-origin").value;
    const dest = document.getElementById("new-shipment-dest").value;
    const carrier = document.getElementById("new-shipment-carrier").value;
    const priority = document.getElementById("new-shipment-priority").value;

    shipmentsData.unshift({
      id, origin, dest, carrier, priority,
      status: "In Transit", progress: 0,
      temp: 4.8, humidity: 43, battery: 100
    });
    
    document.getElementById("val-active-shipments").innerText = parseInt(document.getElementById("val-active-shipments").innerText) + 1;
    renderShipments();
    closeModal();
    form.reset();
    speak(`New shipment ${id} dispatched successfully.`);
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target === document.body) {
      e.preventDefault();
      toggleVoiceAssistant();
    }
  });

  document.getElementById("voice-btn").addEventListener("click", toggleVoiceAssistant);
}

function optimizeRoutes() {
  speak("Initializing route optimization algorithms... plotting shortest path configurations.");
  const mapOverlay = document.getElementById("optimized-route-overlay");
  mapOverlay.setAttribute("opacity", "0.95");
  mapOverlay.setAttribute("stroke", "var(--accent-color)");
  
  const kpiAlert = document.getElementById("kpi-co2");
  kpiAlert.classList.add("blue");
  
  setTimeout(() => {
    document.getElementById("val-co2").innerText = "92.4";
    kpiAlert.querySelector(".trend").innerHTML = `<i data-lucide="trending-down"></i> -11.6% CO2`;
    lucide.createIcons();

    const delayedShip = shipmentsData.find(s => s.id === "TX-204");
    if (delayedShip) {
      delayedShip.status = "In Transit";
      delayedShip.progress = 65;
      speak("Routes optimized. Delay alert resolved.");
      document.getElementById("val-alerts").innerText = "2";
      document.getElementById("val-alerts").classList.remove("warning-text");
      document.getElementById("kpi-delayed").classList.remove("error-glow");
      renderShipments();
    }
  }, 3000);
}

function speak(text) {
  if (!synth) return;
  if (synth.speaking) synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = synth.getVoices().find(voice => voice.lang.includes('en')) || null;
  synth.speak(utterance);
  speechBubbleText.innerText = text;
}

function setupVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    speechBubbleText.innerText = "Voice commands not supported here. Try Chrome/Edge.";
    return;
  }
  
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.lang = 'en-US';
  
  recognition.onstart = () => {
    isListening = true;
    document.getElementById("voice-btn").classList.add("listening");
    speechBubbleText.innerText = "Listening...";
  };
  
  recognition.onresult = (event) => {
    const speechResult = event.results[0][0].transcript.toLowerCase();
    speechBubbleText.innerText = `You said: "${speechResult}"`;
    processVoiceCommand(speechResult);
  };
  
  recognition.onend = () => {
    isListening = false;
    document.getElementById("voice-btn").classList.remove("listening");
  };
}

function toggleVoiceAssistant() {
  if (!recognition) return;
  if (isListening) recognition.stop();
  else recognition.start();
}

function processVoiceCommand(cmd) {
  cmd = cmd.trim().toLowerCase();
  
  if (cmd.includes("show alerts") || cmd.includes("show delays") || cmd.includes("show delayed")) {
    speak("Filtering to active delays.");
    document.querySelector('[data-filter="delayed"]').click();
  }
  else if (cmd.includes("show all") || cmd.includes("reset")) {
    speak("Displaying all shipments.");
    document.querySelector('[data-filter="all"]').click();
    document.getElementById("global-search").value = "";
    searchFilter = "";
    renderShipments();
  }
  else if (cmd.includes("optimize")) {
    optimizeRoutes();
  }
  else if (cmd.includes("add shipment") || cmd.includes("new shipment")) {
    speak("Opening dispatch form.");
    document.getElementById("btn-add-shipment").click();
  }
  else if (cmd.includes("search shipment") || cmd.includes("find shipment")) {
    const parts = cmd.split(/search shipment|find shipment/);
    if (parts[1]) {
      const q = parts[1].trim().toUpperCase();
      speak(`Searching for ${q}`);
      document.getElementById("global-search").value = q;
      searchFilter = q;
      renderShipments();
    }
  }
  else if (cmd.includes("status of")) {
    const parts = cmd.split("status of");
    if (parts[1]) {
      const queryId = parts[1].trim().toUpperCase().replace(/\s+/g, '');
      const item = shipmentsData.find(s => s.id.replace(/-/g, '') === queryId.replace(/-/g, ''));
      if (item) {
        speak(`Shipment ${item.id} from ${item.origin} to ${item.dest} is ${item.status}. Progress is ${item.progress} percent.`);
        const row = document.getElementById(`row-${item.id}`);
        if (row) {
          row.style.backgroundColor = "rgba(139, 92, 246, 0.25)";
          row.scrollIntoView({ behavior: 'smooth' });
          setTimeout(() => row.style.backgroundColor = "", 3500);
        }
      } else {
        speak(`Shipment ${queryId} not found.`);
      }
    }
  }
  else if (cmd.includes("dashboard")) {
    document.getElementById("nav-dashboard").click();
  }
  else if (cmd.includes("inventory")) {
    document.getElementById("nav-inventory").click();
  }
  else {
    speak("Sorry, command not recognized.");
  }
}

function startRealTimeUpdates() {
  setInterval(() => {
    shipmentsData = shipmentsData.map(shipment => {
      if (shipment.status === "In Transit") {
        let newProgress = shipment.progress + Math.floor(Math.random() * 3) + 1;
        if (newProgress >= 100) {
          newProgress = 100;
          shipment.status = "Delivered";
          speak(`Shipment ${shipment.id} arrived at destination.`);
        }
        return { ...shipment, progress: newProgress };
      }
      return shipment;
    });
    renderShipments();

    if (operationsChart) {
      const dataSet = operationsChart.data.datasets[0].data;
      dataSet.shift();
      const newVal = Math.min(100, Math.max(80, dataSet[dataSet.length - 1] + (Math.random() - 0.5) * 2));
      dataSet.push(parseFloat(newVal.toFixed(1)));
      operationsChart.update('none');
    }
  }, 10000);
}