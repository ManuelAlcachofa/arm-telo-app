// Categorías de ejemplo, iguales a las que crea Liquibase en catalogo-service.
// Las usa el backend simulado de las pruebas (src/test/servidorFalso.js).
// Los datos reales de la tienda vienen del backend (API REST).

export const SEMILLAS = {
  categorias: [
    { id: 1, nombre: 'Procesadores', descripcion: 'CPU AMD y Intel para todo presupuesto.', icono: 'bi-cpu' },
    { id: 2, nombre: 'Tarjetas de video', descripcion: 'GPU para juegos, diseño y trabajo.', icono: 'bi-gpu-card' },
    { id: 3, nombre: 'Memoria RAM', descripcion: 'Módulos DDR4 y DDR5.', icono: 'bi-memory' },
    { id: 4, nombre: 'Almacenamiento', descripcion: 'SSD, discos duros y unidades NVMe.', icono: 'bi-device-ssd' },
    { id: 5, nombre: 'Placas madre', descripcion: 'Placas para plataformas AMD e Intel.', icono: 'bi-motherboard' },
    { id: 6, nombre: 'Fuentes de poder', descripcion: 'Fuentes certificadas de distintas potencias.', icono: 'bi-lightning-charge' },
    { id: 7, nombre: 'Gabinetes', descripcion: 'Gabinetes con buen flujo de aire.', icono: 'bi-pc' },
    { id: 8, nombre: 'Periféricos', descripcion: 'Teclados, mouse, audífonos y monitores.', icono: 'bi-keyboard' },
  ],
};
