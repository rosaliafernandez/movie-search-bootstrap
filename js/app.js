// js/app.js
document.addEventListener("DOMContentLoaded", () => {
  const inputBuscar = document.getElementById("inputBuscar");
  const btnBuscar = document.getElementById("btnBuscar");
  const lista = document.getElementById("lista");

  let peliculas = [];

  // 🔹 Paso 1: Cargar películas al iniciar
  fetch("https://japceibal.github.io/japflix_api/movies-data.json")
    .then(response => response.json())
    .then(data => {
      peliculas = data;
    })
    .catch(err => console.error("Error al cargar las películas:", err));

  // 🔹 Convertir vote_average (0-10) a estrellas (0-5)
  const renderizarEstrellas = (vote) => {
    const valor = vote / 2; // Escala de 10 a 5
    const estrellas = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(valor)) {
        estrellas.push('<i class="fa fa-star"></i>');
      } else if (i - 0.5 <= valor) {
        estrellas.push('<i class="fa fa-star-half-o"></i>');
      } else {
        estrellas.push('<i class="fa fa-star-o"></i>');
      }
    }
    return estrellas.join("");
  };

  // 🔹 Buscar películas cuando se hace clic en "Buscar"
  const buscarPeliculas = () => {
    const query = inputBuscar.value.trim().toLowerCase();
    if (!query) return;

    lista.innerHTML = ""; // Limpiar resultados anteriores

    const resultados = peliculas.filter(peli =>
      peli.title.toLowerCase().includes(query) ||
      peli.tagline?.toLowerCase().includes(query) ||
      peli.overview.toLowerCase().includes(query) ||
     (peli.genres && peli.genres.some(gen => String(gen).toLowerCase().includes(query)))
    );

    resultados.forEach(peli => {
      const item = document.createElement("li");
      item.className = "list-group-item";
      item.innerHTML = `
        <h5>${peli.title}</h5>
        <small class="text-muted">${peli.tagline || 'Sin lema'}</small>
        <div class="mt-1">
          ${renderizarEstrellas(peli.vote_average)}
          <span class="ms-2">${peli.vote_average.toFixed(1)}</span>
        </div>
      `;
      item.addEventListener("click", () => mostrarDetalles(peli));
      lista.appendChild(item);
    });
  };

  // 🔹 Mostrar detalles en Offcanvas al hacer clic
  const mostrarDetalles = (peli) => {
    document.getElementById("offcanvasTopLabel").textContent = peli.title;
    document.getElementById("offcanvasOverview").textContent = peli.overview;

    // Mostrar géneros como badges
    const genresEl = document.getElementById("offcanvasGenres");
    genresEl.innerHTML = "";
    if (peli.genres && peli.genres.length > 0) {
      peli.genres.forEach(genre => {
        const badge = document.createElement("span");
        badge.className = "badge bg-secondary me-1 mb-1";
        badge.textContent = genre;
        genresEl.appendChild(badge);
      });
    } else {
      genresEl.textContent = "No disponible";
    }

    // Llenar dropdown con más info
    const dropdownMenu = document.getElementById("dropdownMenu");
    const releaseYear = peli.release_date ? new Date(peli.release_date).getFullYear() : "Desconocido";
    const runtime = peli.runtime ? `${peli.runtime} min` : "Desconocido";
    const budget = peli.budget ? `$${peli.budget.toLocaleString()}` : "No disponible";
    const revenue = peli.revenue ? `$${peli.revenue.toLocaleString()}` : "No disponible";

    dropdownMenu.innerHTML = `
      <li><strong>Año:</strong> ${releaseYear}</li>
      <li><strong>Duración:</strong> ${runtime}</li>
      <li><strong>Presupuesto:</strong> ${budget}</li>
      <li><strong>Ganancias:</strong> ${revenue}</li>
    `;

    // Mostrar el offcanvas
    const offcanvasElement = document.getElementById("offcanvasTop");
    const offcanvas = new bootstrap.Offcanvas(offcanvasElement);
    offcanvas.show();
  };

  // 🔹 Eventos
  btnBuscar.addEventListener("click", buscarPeliculas);
  inputBuscar.addEventListener("keypress", (e) => {
    if (e.key === "Enter") buscarPeliculas();
  });
});
