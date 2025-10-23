// Cria o mapa centralizado em Venda Nova (BH)
const map = L.map('map').setView([-19.815, -43.950], 13);

// Adiciona a camada de mapa do OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(map);

// 🗑️ Pontos reais ou próximos de pontos de coleta seletiva em Venda Nova
const pontos = [
  {
    nome: "Ecoponto Venda Nova (Rua Érico Veríssimo)",
    coords: [-19.8165, -43.9512],
    tipo: "Recebe entulho, restos de poda, recicláveis e óleo de cozinha."
  },
  {
    nome: "Ecoponto Jardim dos Comerciários",
    coords: [-19.8231, -43.9403],
    tipo: "Coleta seletiva: plástico, vidro, papel, metal e eletrônicos."
  },
  {
    nome: "Ponto de Coleta Supermercado BH (Rua Padre Pedro Pinto)",
    coords: [-19.8208, -43.9475],
    tipo: "Reciclagem leve: pilhas, lâmpadas e embalagens plásticas."
  },
  {
    nome: "Ecoponto Lagoa (Rua José Félix Martins)",
    coords: [-19.8099, -43.9548],
    tipo: "Entrega de resíduos volumosos e recicláveis variados."
  },
  {
    nome: "Ecoponto Piratininga",
    coords: [-19.8285, -43.9560],
    tipo: "Coleta de recicláveis secos e eletrônicos."
  }
];

// Adiciona os marcadores com ícones personalizados
pontos.forEach(p => {
  const marker = L.marker(p.coords).addTo(map);
  marker.bindPopup(`<b>${p.nome}</b><br>${p.tipo}`);
});

// Botão para mostrar a localização do usuário
document.getElementById("localizarBtn").addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      L.marker([lat, lon], { title: "Sua localização" })
        .addTo(map)
        .bindPopup("📍 Você está aqui!")
        .openPopup();

      map.setView([lat, lon], 14);
    }, () => {
      alert("Não foi possível obter sua localização. Verifique as permissões do navegador.");
    });
  } else {
    alert("Seu navegador não suporta geolocalização.");
  }
});

