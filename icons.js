/* Laxassessor: ícones próprios do app (SVG, 24x24, traço arredondado + preenchimento suave).
   LaxIcons.svg(nome) -> <svg>…</svg>
   LaxIcons.forItem({cat, sub, desc, conta, tipo}) -> HTML do selo (quadrado colorido com o ícone),
   usando um selo de marca quando a descrição é uma marca conhecida.
   Partes com class="f" ficam preenchidas com a cor do ícone em transparência. */
(function () {
  const I = {
    /* ---------- categorias ---------- */
    food: '<path class="f" d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M4 12h16a8 8 0 0 1-16 0zM9 3c-1 1.3 1 2.4 0 4M13 3c-1 1.3 1 2.4 0 4M17 4c-.8 1 .8 2 0 3"/>',
    health: '<path class="f" d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/><path d="M8.5 12.5h2l1-2 1.6 4 1-2h1.4"/>',
    transport: '<path class="f" d="M4.5 16.5V12l1.8-5A2 2 0 0 1 8.2 5.6h7.6a2 2 0 0 1 1.9 1.4l1.8 5v4.5z"/><path d="M4.5 16.5V12l1.8-5A2 2 0 0 1 8.2 5.6h7.6a2 2 0 0 1 1.9 1.4l1.8 5v4.5zM4.5 12h15M6 16.5v2M18 16.5v2"/><circle cx="8" cy="14.3" r=".9"/><circle cx="16" cy="14.3" r=".9"/>',
    home: '<path class="f" d="M5 10.5V20h14v-9.5L12 4.5z"/><path d="M3.5 11.8 12 4.5l8.5 7.3M5 10.5V20h14v-9.5"/><path d="M10 20v-5.5h4V20"/>',
    bills: '<rect class="f" x="5" y="3.5" width="14" height="17" rx="2.2"/><rect x="5" y="3.5" width="14" height="17" rx="2.2"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/>',
    fun: '<path class="f" d="M12 3.5l2.5 5.2 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"/><path d="M12 3.5l2.5 5.2 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"/>',
    shop: '<path class="f" d="M5.5 8h13l-1 12h-11z"/><path d="M5.5 8h13l-1 12h-11zM9 8V6.5a3 3 0 0 1 6 0V8"/>',
    care: '<path class="f" d="M9.5 9.5h5v10a1.5 1.5 0 0 1-1.5 1.5h-2a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M9.5 9.5h5v10a1.5 1.5 0 0 1-1.5 1.5h-2a1.5 1.5 0 0 1-1.5-1.5zM10.5 9.5V7h3v2.5M11 7V4.5h4"/><path d="M18 5.5l1.2-1.2M18.5 8h1.6"/>',
    edu: '<path class="f" d="M12 5 2.5 9.5 12 14l9.5-4.5z"/><path d="M12 5 2.5 9.5 12 14l9.5-4.5zM6.5 11.5v4.3c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.3M21.5 9.5v5"/>',
    pet: '<ellipse class="f" cx="12" cy="15.5" rx="4" ry="3.5"/><ellipse cx="12" cy="15.5" rx="4" ry="3.5"/><circle cx="6" cy="10.5" r="1.7"/><circle cx="9.5" cy="6.8" r="1.7"/><circle cx="14.5" cy="6.8" r="1.7"/><circle cx="18" cy="10.5" r="1.7"/>',
    money: '<rect class="f" x="3" y="6.5" width="18" height="11" rx="2"/><rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.3 9.5v.01M17.7 14.5v.01"/>',
    gift: '<rect class="f" x="4" y="9.5" width="16" height="10.5" rx="1.5"/><path d="M4 9.5h16v3.5H4zM5.5 13v7h13v-7M12 9.5V20M12 9.5S10.6 5 8.3 5.4c-1.7.3-1.6 2.5 0 3.2 1.2.6 3.7.9 3.7.9zM12 9.5s1.4-4.5 3.7-4.1c1.7.3 1.6 2.5 0 3.2-1.2.6-3.7.9-3.7.9z"/>',
    heart: '<path class="f" d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/><path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
    question: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 16.6v.01"/>',
    in: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M8.2 12.7 12 16.5l3.8-3.8"/>',

    /* ---------- alimentação ---------- */
    cart: '<path class="f" d="M6.5 7h13l-1.6 7.2a1.5 1.5 0 0 1-1.5 1.2H9z"/><path d="M3 4h2.5l2.6 11.4h9.3a1.5 1.5 0 0 0 1.5-1.2L20.5 7H6.3"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
    dish: '<circle class="f" cx="12" cy="13" r="5.5"/><circle cx="12" cy="13" r="5.5"/><path d="M3.5 5v4.5a1.5 1.5 0 0 0 3 0V5M5 5v15M20.5 5c-1.7 0-2.5 2-2.5 5h2.5M20.5 5v15"/>',
    bike: '<rect class="f" x="3" y="5.5" width="7" height="6" rx="1"/><rect x="3" y="5.5" width="7" height="6" rx="1"/><path d="M6.5 5.5v6M4 17h5l3-5.5h3.5l3 5.5M15.5 8h2.5"/><circle cx="5.5" cy="17.5" r="2.2"/><circle cx="18.5" cy="17.5" r="2.2"/>',
    burger: '<path class="f" d="M4.5 11a7.5 5.5 0 0 1 15 0z"/><path d="M4.5 11a7.5 5.5 0 0 1 15 0zM4 14h16M5 17h14a1.5 1.5 0 0 1-1.5 2h-11A1.5 1.5 0 0 1 5 17z"/><path d="M9 8.5v.01M12 7.5v.01M15 8.5v.01"/>',
    coffee: '<path class="f" d="M5 9.5h11v5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14.5z"/><path d="M5 9.5h11v5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14.5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c-.8 1 .8 2 0 3.3M12 3.5c-.8 1 .8 2 0 3.3"/>',
    /* ---------- saúde ---------- */
    pill: '<path class="f" d="M5 13.7 13.7 5a4.2 4.2 0 0 1 6 6L11 19.7a4.2 4.2 0 0 1-6-6z"/><path d="M5 13.7 13.7 5a4.2 4.2 0 0 1 6 6L11 19.7a4.2 4.2 0 0 1-6-6zM9.3 9.3l5.4 5.4"/>',
    jar: '<rect class="f" x="6" y="7.5" width="12" height="13" rx="2.5"/><rect x="6" y="7.5" width="12" height="13" rx="2.5"/><path d="M7.5 7.5v-3h9v3M9.5 12.5h5M9.5 15.5h5"/>',
    dumbbell: '<path class="f" d="M5 8h2.5v8H5zM16.5 8H19v8h-2.5z"/><path d="M5 8h2.5v8H5zM16.5 8H19v8h-2.5zM7.5 12h9M3 10v4M21 10v4"/>',
    steth: '<circle class="f" cx="17.5" cy="15" r="2.3"/><path d="M6 4H5v5a4.5 4.5 0 0 0 9 0V4h-1M9.5 13.5v1.5a5 5 0 0 0 10 0v-1.7"/><circle cx="17.5" cy="15" r="2.3"/>',
    /* ---------- transporte ---------- */
    fuel: '<rect class="f" x="4.5" y="4" width="10" height="16" rx="1.8"/><path d="M4.5 20V5.8A1.8 1.8 0 0 1 6.3 4h6.4a1.8 1.8 0 0 1 1.8 1.8V20M3 20h13M7 7.5h5v4H7zM14.5 10h2a1.5 1.5 0 0 1 1.5 1.5v4a1.3 1.3 0 0 0 2.6 0V8.5L18 6"/>',
    pin: '<path class="f" d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    bus: '<rect class="f" x="5" y="3.5" width="14" height="14" rx="2.5"/><rect x="5" y="3.5" width="14" height="14" rx="2.5"/><path d="M5 11h14M9 3.5v.01M7 17.5V20M17 17.5V20"/><circle cx="8.3" cy="14.3" r=".9"/><circle cx="15.7" cy="14.3" r=".9"/>',
    parking: '<rect class="f" x="4" y="4" width="16" height="16" rx="3.5"/><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M10 16.5v-9h3a2.8 2.8 0 0 1 0 5.6h-3"/>',
    wrench: '<path class="f" d="M14.5 4.5a4.5 4.5 0 0 0-4.2 6.1L4.6 16.3a1.8 1.8 0 0 0 2.6 2.6l5.7-5.7a4.5 4.5 0 0 0 6.1-4.2l-2.6 2.6-2.6-.7-.7-2.6z"/><path d="M14.5 4.5a4.5 4.5 0 0 0-4.2 6.1L4.6 16.3a1.8 1.8 0 0 0 2.6 2.6l5.7-5.7a4.5 4.5 0 0 0 6.1-4.2l-2.6 2.6-2.6-.7-.7-2.6z"/>',
    /* ---------- moradia ---------- */
    key: '<circle class="f" cx="8" cy="12" r="4"/><circle cx="8" cy="12" r="4"/><path d="M12 12h8.5M17 12v3M20 12v2"/>',
    building: '<rect class="f" x="5" y="3.5" width="14" height="17" rx="1.5"/><rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 7.5h.01M12 7.5h.01M15 7.5h.01M9 11h.01M12 11h.01M15 11h.01M9 14.5h.01M15 14.5h.01M10.5 20.5v-3h3v3"/>',
    bolt: '<path class="f" d="M13.5 2.5 5 13.5h6.5l-1 8 8.5-11h-6.5z"/><path d="M13.5 2.5 5 13.5h6.5l-1 8 8.5-11h-6.5z"/>',
    drop: '<path class="f" d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/><path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5zM9 14.5a3 3 0 0 0 3 3"/>',
    flame: '<path class="f" d="M12 21a6 6 0 0 0 6-6c0-4-3-6-3-9.5-2 1.2-3 3-3 5-1.3-.8-2-2-2-3.5C7.8 8.5 6 11.3 6 15a6 6 0 0 0 6 6z"/><path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-3-9.5-2 1.2-3 3-3 5-1.3-.8-2-2-2-3.5C7.8 8.5 6 11.3 6 15a6 6 0 0 0 6 6zM12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.6 2.5-3.5 2.5-3.5s2.5 1.9 2.5 3.5A2.5 2.5 0 0 1 12 21z"/>',
    wifi: '<path class="f" d="M12 19.5l-3-3a4.3 4.3 0 0 1 6 0z"/><path d="M3 9.5a12.7 12.7 0 0 1 18 0M6 12.7a8.5 8.5 0 0 1 12 0M9 15.9a4.3 4.3 0 0 1 6 0M12 19.5v.01"/>',
    hammer: '<path class="f" d="M13 4.5 9.5 8l3.5 3.5L16.5 8z"/><path d="M13 4.5 9.5 8l3.5 3.5L16.5 8zM11.3 9.8 4.5 16.6a1.6 1.6 0 0 0 2.3 2.3l6.8-6.8M16.5 8l3 3M15 3l2.5 2.5"/>',
    /* ---------- contas ---------- */
    phone: '<rect class="f" x="7" y="2.5" width="10" height="19" rx="2.5"/><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    play: '<rect class="f" x="3" y="5" width="18" height="13" rx="2.5"/><rect x="3" y="5" width="18" height="13" rx="2.5"/><path d="M10.5 9v5l4-2.5zM8 21h8"/>',
    repeat: '<path class="f" d="M7 7h10a3 3 0 0 1 3 3v1H4v-1a3 3 0 0 1 3-3z"/><path d="M17 3.5 20.5 7 17 10.5M20.5 7H7a3 3 0 0 0-3 3v1M7 20.5 3.5 17 7 13.5M3.5 17H17a3 3 0 0 0 3-3v-1"/>',
    /* ---------- lazer ---------- */
    drink: '<path class="f" d="M5 4.5h14l-7 8z"/><path d="M5 4.5h14l-7 8zM12 12.5V20M8 20h8M15.5 8.5l2.5-5"/>',
    ticket: '<path class="f" d="M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4z"/><path d="M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4z"/><path d="M14.5 8.5v1.5M14.5 11.3v1.4M14.5 14v1.5"/>',
    plane: '<path class="f" d="M10.5 13.5 3 11l1.5-1.5 7.5 1L16.5 6a2 2 0 0 1 2.8 2.8L14.8 13.3l1 7.5-1.5 1.5-2.5-7.5-3.2 3.2.3 2.5-1.2 1.2-1.7-3.3-3.3-1.7L4.9 16l2.5.3z"/><path d="M10.5 13.5 3 11l1.5-1.5 7.5 1L16.5 6a2 2 0 0 1 2.8 2.8L14.8 13.3l1 7.5-1.5 1.5-2.5-7.5-3.2 3.2.3 2.5-1.2 1.2-1.7-3.3-3.3-1.7L4.9 16l2.5.3z"/>',
    game: '<path class="f" d="M7.5 7.5h9A4.5 4.5 0 0 1 21 12l.3 3.7a2.4 2.4 0 0 1-4.2 1.8L15 15H9l-2.1 2.5a2.4 2.4 0 0 1-4.2-1.8L3 12a4.5 4.5 0 0 1 4.5-4.5z"/><path d="M7.5 7.5h9A4.5 4.5 0 0 1 21 12l.3 3.7a2.4 2.4 0 0 1-4.2 1.8L15 15H9l-2.1 2.5a2.4 2.4 0 0 1-4.2-1.8L3 12a4.5 4.5 0 0 1 4.5-4.5zM8 10v3M6.5 11.5h3M15.5 10.5v.01M17 12.5v.01"/>',
    /* ---------- compras ---------- */
    shirt: '<path class="f" d="M8.5 4 4 6.5l1.8 4 2.2-.8V20h8V9.7l2.2.8 1.8-4L15.5 4a3.5 3.5 0 0 1-7 0z"/><path d="M8.5 4 4 6.5l1.8 4 2.2-.8V20h8V9.7l2.2.8 1.8-4L15.5 4a3.5 3.5 0 0 1-7 0z"/>',
    laptop: '<rect class="f" x="5" y="5" width="14" height="10" rx="1.5"/><rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 18.5h18l-1.5-3.5h-15z"/>',
    sofa: '<path class="f" d="M5 11.5V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2.5"/><path d="M5 11.5V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2.5M3.5 17v-4.5a1.8 1.8 0 0 1 3.5 0V14h10v-1.5a1.8 1.8 0 0 1 3.5 0V17zM5.5 17v2M18.5 17v2"/>',
    box: '<path class="f" d="M4 8 12 4l8 4v8.5l-8 4-8-4z"/><path d="M4 8 12 4l8 4v8.5l-8 4-8-4zM4 8l8 4 8-4M12 12v8.5M8 6l8 4"/>',
    /* ---------- cuidados ---------- */
    scissors: '<circle class="f" cx="6.5" cy="17" r="2.7"/><circle class="f" cx="17.5" cy="17" r="2.7"/><circle cx="6.5" cy="17" r="2.7"/><circle cx="17.5" cy="17" r="2.7"/><path d="M8.5 15 17 4M15.5 15 7 4"/>',
    /* ---------- educação ---------- */
    book: '<path class="f" d="M4 5.5A2 2 0 0 1 6 4h5v15H6a2 2 0 0 0-2 1.5z"/><path d="M4 5.5A2 2 0 0 1 6 4h5v15H6a2 2 0 0 0-2 1.5zM20 5.5A2 2 0 0 0 18 4h-5v15h5a2 2 0 0 1 2 1.5zM4 5.5v15M20 5.5v15"/>',
    school: '<path class="f" d="M4 20V10l8-5 8 5v10z"/><path d="M4 20V10l8-5 8 5v10zM2.5 20h19M10 20v-4.5h4V20M12 5V2.5h3"/><circle cx="12" cy="11" r="1.6"/>',
    play2: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M10.2 8.5v7l5.5-3.5z"/>',
    /* ---------- financeiro ---------- */
    card: '<rect class="f" x="3" y="5.5" width="18" height="13" rx="2.2"/><rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="M3 9.5h18M6.5 14.5h4"/>',
    receipt: '<path class="f" d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4zM9 8h6M9 11.5h6M9 15h3.5"/>',
    chart: '<path class="f" d="M4 20V14l4-3 4 3 7-7v13z"/><path d="M4 14l4-3 4 3 7-7M15 7h4v4M4 20h16"/>',
    hand: '<path class="f" d="M12 12.5s-4-2.4-4-5.2A2.3 2.3 0 0 1 12 6a2.3 2.3 0 0 1 4 1.3c0 2.8-4 5.2-4 5.2z"/><path d="M12 12.5s-4-2.4-4-5.2A2.3 2.3 0 0 1 12 6a2.3 2.3 0 0 1 4 1.3c0 2.8-4 5.2-4 5.2zM3 15h3.5l3 2H14a1.5 1.5 0 0 1 0 3H8.5M14 17l4.5-2a1.6 1.6 0 0 1 1.8 2.5L16 20.5H6.5"/>',
    /* ---------- receitas ---------- */
    wallet: '<path class="f" d="M4 7.5h14.5A1.5 1.5 0 0 1 20 9v9.5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M4 7.5h14.5A1.5 1.5 0 0 1 20 9v9.5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18.5V6a2 2 0 0 1 2-2h10v3.5M15.5 13.5h.01"/>',
    sparkle: '<path class="f" d="M12 3c.8 4.5 2.5 6.2 7 7-4.5.8-6.2 2.5-7 7-.8-4.5-2.5-6.2-7-7 4.5-.8 6.2-2.5 7-7z"/><path d="M12 3c.8 4.5 2.5 6.2 7 7-4.5.8-6.2 2.5-7 7-.8-4.5-2.5-6.2-7-7 4.5-.8 6.2-2.5 7-7zM18.5 16.5l.6 2 2 .6-2 .6-.6 2-.6-2-2-.6 2-.6z"/>',
    briefcase: '<rect class="f" x="3.5" y="7.5" width="17" height="12" rx="2"/><rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17M12 12.5v1.5"/>',
    tag: '<path class="f" d="M3.5 12.3V4.5a1 1 0 0 1 1-1h7.8l8.2 8.2a1.4 1.4 0 0 1 0 2l-6.8 6.8a1.4 1.4 0 0 1-2 0z"/><path d="M3.5 12.3V4.5a1 1 0 0 1 1-1h7.8l8.2 8.2a1.4 1.4 0 0 1 0 2l-6.8 6.8a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/>',
    arrows: '<path class="f" d="M4 8h12l-3-3.5M20 16H8l3 3.5"/><path d="M4 8h15M15.5 4.5 19 8l-3.5 3.5M20 16H5M8.5 12.5 5 16l3.5 3.5"/>',
    undo: '<path class="f" d="M5 9h9.5a5 5 0 0 1 0 10H9"/><path d="M5 9h9.5a5 5 0 0 1 0 10H9M8.5 5.5 5 9l3.5 3.5"/>',
    sprout: '<path class="f" d="M12 13C12 8.5 9 6 4.5 6c0 4.5 3 7 7.5 7zM12 11c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6z"/><path d="M12 20.5V11M12 13C12 8.5 9 6 4.5 6c0 4.5 3 7 7.5 7zM12 11c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6z"/>',
    coins: '<ellipse class="f" cx="9" cy="7" rx="5.5" ry="2.5"/><ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5M3.5 11v4c0 1.4 2.5 2.5 5.5 2.5M14.5 7v2.5"/><ellipse class="f" cx="15" cy="13" rx="5.5" ry="2.5"/><ellipse cx="15" cy="13" rx="5.5" ry="2.5"/><path d="M9.5 13v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4"/>',
    /* ---------- empresa ---------- */
    truck: '<path class="f" d="M3 6.5h11v10H3z"/><path d="M3 6.5h11v10H3zM14 10h3.8l3.2 3.5v3H14"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    gear: '<circle class="f" cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    people: '<circle class="f" cx="9" cy="8.5" r="3"/><circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M15.5 6a2.8 2.8 0 0 1 0 5.4M17.5 14.2a5 5 0 0 1 3 5.3"/>',
    person: '<circle class="f" cx="12" cy="8" r="3.5"/><circle cx="12" cy="8" r="3.5"/><path d="M5 20.5a7 7 0 0 1 14 0"/>',
    shield: '<path class="f" d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z"/><path d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6zM9.2 12l2 2 3.6-3.8"/>',
    gov: '<path class="f" d="M3.5 9 12 4l8.5 5z"/><path d="M3.5 9 12 4l8.5 5zM5.5 9v8M10 9v8M14 9v8M18.5 9v8M3 20h18M4 17h16"/>',
    megaphone: '<path class="f" d="M4 10v4h3l8 4.5v-13L7 10z"/><path d="M4 10v4h3l8 4.5v-13L7 10zM7 14l1 5h2.5L10 14.5M18 9.5a3.5 3.5 0 0 1 0 5"/>',
    globe: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5S9.7 5.9 12 3.5z"/>',
    code: '<rect class="f" x="3" y="4.5" width="18" height="15" rx="2.2"/><rect x="3" y="4.5" width="18" height="15" rx="2.2"/><path d="M9.5 10l-2.5 2.5 2.5 2.5M14.5 10l2.5 2.5-2.5 2.5"/>',
    calc: '<rect class="f" x="5" y="3" width="14" height="18" rx="2.2"/><rect x="5" y="3" width="14" height="18" rx="2.2"/><path d="M8 6.5h8v3H8zM8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
    scale: '<path class="f" d="M3 14.5 6 8l3 6.5a3 3 0 0 1-6 0zM15 14.5 18 8l3 6.5a3 3 0 0 1-6 0z"/><path d="M12 4v16M7.5 20h9M5 6.5h14M3 14.5 6 8l3 6.5a3 3 0 0 1-6 0zM15 14.5 18 8l3 6.5a3 3 0 0 1-6 0z"/>',
    pos: '<rect class="f" x="6" y="3" width="12" height="18" rx="2.2"/><rect x="6" y="3" width="12" height="18" rx="2.2"/><path d="M9 6.5h6v4H9zM9.5 14h.01M12 14h.01M14.5 14h.01M9.5 17h.01M12 17h.01M14.5 17h.01"/>',
    percent: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M8.5 15.5l7-7"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/>',
    store: '<path class="f" d="M4 9.5 5.5 4h13L20 9.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 9.5z"/><path d="M4 9.5 5.5 4h13L20 9.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 9.5zM5.5 12v8h13v-8M10 20v-4.5h4V20"/>',
    bank: '<path class="f" d="M3.5 9 12 4l8.5 5z"/><path d="M3.5 9 12 4l8.5 5zM6 9v8M10 9v8M14 9v8M18 9v8M3 20h18"/>',

    /* ---------- interface ---------- */
    mic: '<rect class="f" x="9" y="3" width="6" height="11" rx="3"/><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    tabLax: '<path class="f" d="M6.3 19.5c-2 0-3-1-2.8-2.8C4.1 10.3 7.6 4.5 12 4.5s7.9 5.8 8.5 12.2c.2 1.8-.8 2.8-2.8 2.8z"/><path d="M6.3 19.5c-2 0-3-1-2.8-2.8C4.1 10.3 7.6 4.5 12 4.5s7.9 5.8 8.5 12.2c.2 1.8-.8 2.8-2.8 2.8z"/><path d="M9.6 10.6v1.2M14.4 10.6v1.2M10.4 14.2c.9.8 2.3.8 3.2 0"/>',
    tabSheet: '<rect class="f" x="4" y="3.5" width="16" height="17" rx="2.5"/><rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M4 9h16M4 14.5h16M10 9v11.5"/>',
    tabGoal: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.3"/>',
    tabSet: '<circle class="f" cx="12" cy="12" r="3"/><path d="M12 2.8l1.6 2.4 2.8-.6.6 2.8 2.4 1.6-1.3 2.5 1.3 2.5-2.4 1.6-.6 2.8-2.8-.6-1.6 2.4-1.6-2.4-2.8.6-.6-2.8L4 15.5l1.3-2.5L4 10.5 6.4 9 7 6.2l2.8.6z"/><circle cx="12" cy="12" r="3"/>',
    compare: '<rect class="f" x="4" y="9" width="5" height="11" rx="1.5"/><rect x="4" y="9" width="5" height="11" rx="1.5"/><rect x="15" y="4" width="5" height="16" rx="1.5"/><path d="M10.5 6.5h3M12 5l1.5 1.5L12 8"/>',
    tabLim: '<path class="f" d="M3.5 16a8.5 8.5 0 0 1 17 0z"/><path d="M3.5 16a8.5 8.5 0 0 1 17 0M12 16l4-5M6.5 12.2l1 .7M12 7.5v1.3M17.5 12.2l-1 .7M3.5 19.5h17"/>',
    tabMore: '<rect class="f" x="4" y="4" width="6.5" height="6.5" rx="2"/><rect class="f" x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
    minus: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',
    plus: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M8 12h8M12 8v8"/>',
    ask: '<path class="f" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V17h0A2.5 2.5 0 0 1 4 14.5z"/><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5zM10 8.6a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1v.3M12 13.9h.01"/>',
    upload: '<path class="f" d="M4 14.5h16V20H4z"/><path d="M4 14.5V20h16v-5.5M12 15V4M7.5 8.5 12 4l4.5 4.5"/>',
    download: '<path class="f" d="M4 14.5h16V20H4z"/><path d="M4 14.5V20h16v-5.5M12 4v11M7.5 10.5 12 15l4.5-4.5"/>',
    moon: '<path class="f" d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    sun: '<circle class="f" cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    contrast: '<circle cx="12" cy="12" r="8.5"/><path class="f" d="M12 3.5a8.5 8.5 0 0 1 0 17z"/><path d="M12 3.5v17"/>',
    vibrate: '<rect class="f" x="8" y="3.5" width="8" height="17" rx="2"/><rect x="8" y="3.5" width="8" height="17" rx="2"/><path d="M4.5 8.5v7M19.5 8.5v7M2 10.5v3M22 10.5v3"/>',
    cube: '<path class="f" d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    quote: '<path class="f" d="M5 11h5v6H5zM14 11h5v6h-5z"/><path d="M5 17v-6h5v6zM5 11c0-3 1.5-4.5 4-5M14 17v-6h5v6zM14 11c0-3 1.5-4.5 4-5"/>',
    camera: '<path class="f" d="M3.5 8.5A2 2 0 0 1 5.5 6.5h2.2l1.5-2h5.6l1.5 2h2.2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M3.5 8.5A2 2 0 0 1 5.5 6.5h2.2l1.5-2h5.6l1.5 2h2.2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.6"/>',
    eyeoff: '<path d="M2.5 12S6 5.5 12 5.5c1.6 0 3 .4 4.2 1.1M21.5 12s-1.3 2.4-3.8 4.3M14.6 17.9c-.8.4-1.7.6-2.6.6-6 0-9.5-6.5-9.5-6.5s1-1.9 2.9-3.7M9.9 9.9a3 3 0 0 0 4.2 4.2M4 4l16 16"/>',
    eye: '<path class="f" d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    cloud: '<path class="f" d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18.5z"/><path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18.5z"/>',
    sync: '<path d="M19.5 9A8 8 0 0 0 5 7.5M4.5 15A8 8 0 0 0 19 16.5M5 3.5v4h4M19 20.5v-4h-4"/>',
    bell: '<path class="f" d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
    palette: '<path class="f" d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.2.3-2.4 1.6-2.4h1.7a3.8 3.8 0 0 0 3.8-3.8C20.5 7.3 16.7 3.5 12 3.5z"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.2.3-2.4 1.6-2.4h1.7a3.8 3.8 0 0 0 3.8-3.8C20.5 7.3 16.7 3.5 12 3.5z"/><circle cx="8" cy="11" r="1.1"/><circle cx="11" cy="7.6" r="1.1"/><circle cx="15.3" cy="8.4" r="1.1"/>',
    wave: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    info: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    chev: '<path d="M9.5 6l6 6-6 6"/>',
    trash: '<path class="f" d="M6 7h12l-1 13H7z"/><path d="M4 7h16M6 7l1 13h10l1-13M9.5 7V4.5h5V7M10 11v5.5M14 11v5.5"/>',
    pencil: '<path class="f" d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3"/>',
    trophy: '<path class="f" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v3.5M8.5 20.5h7M9.5 17.5h5v3h-5z"/>',
    calendar: '<rect class="f" x="4" y="5" width="16" height="15" rx="2.2"/><rect x="4" y="5" width="16" height="15" rx="2.2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>',
    lock: '<rect class="f" x="5" y="10.5" width="14" height="10" rx="2"/><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    piggy: '<path class="f" d="M5 12.5a6.5 5.5 0 0 1 11.6-3.4l2.4-1.6v3.3l1.5 1.2v3h-1.8a6.5 6.5 0 0 1-2.2 2.2V20h-2.8v-1.5h-3.4V20H7.5v-2.3A5.6 5.6 0 0 1 5 12.5z"/><path d="M5 12.5a6.5 5.5 0 0 1 11.6-3.4l2.4-1.6v3.3l1.5 1.2v3h-1.8a6.5 6.5 0 0 1-2.2 2.2V20h-2.8v-1.5h-3.4V20H7.5v-2.3A5.6 5.6 0 0 1 5 12.5zM5 12.5c-1.5 0-2.3-.8-2.3-2M10 7.5h3.5M15.8 11.5h.01"/>',
  };

  /* subcategoria -> ícone (pessoal e empresa) */
  const SUB = {
    "Pensão & Mesada": "hand", "Babá & Empregada": "person", "Impostos": "gov", "Documentos & Cartório": "receipt", "Seguros": "shield", "Pix & Saques": "arrows",
    "Mercado": "cart", "Restaurante": "dish", "Delivery": "bike", "Lanches & Doces": "burger", "Padaria & Café": "coffee",
    "Suplementos": "jar", "Farmácia": "pill", "Academia & Esporte": "dumbbell", "Consultas & Exames": "steth",
    "Combustível": "fuel", "App de corrida": "pin", "Transporte público": "bus", "Estacionamento & Pedágio": "parking", "Manutenção do veículo": "wrench",
    "Aluguel": "key", "Condomínio": "building", "Energia": "bolt", "Água": "drop", "Gás": "flame", "Internet & TV": "wifi", "Manutenção da casa": "hammer", "Casa & Imóvel": "home",
    "Celular": "phone", "Streaming": "play", "Outras assinaturas": "repeat",
    "Bares & Festas": "drink", "Cinema & Passeios": "ticket", "Viagens": "plane", "Jogos": "game",
    "Roupas & Calçados": "shirt", "Eletrônicos": "laptop", "Casa & Decoração": "sofa", "Presentes": "gift", "Lojas online": "box",
    "Cabelo & Barba": "scissors", "Higiene & Cosméticos": "care",
    "Cursos": "play2", "Livros & Material": "book", "Faculdade & Escola": "school",
    "Pet": "pet", "Cartão & Taxas": "card", "Empréstimos & Parcelas": "receipt", "Investimentos": "chart", "Doações": "hand", "A classificar": "question",
    "Salário": "wallet", "Extras & Bônus": "sparkle", "Freelas & Serviços": "briefcase", "Vendas": "tag", "Pix & Transferências": "arrows",
    "Reembolsos": "undo", "Rendimentos": "sprout", "Presentes & Mesada": "gift", "Outras receitas": "coins",
    "Fornecedores & Estoque": "box", "Frete & Logística": "truck", "Equipamentos": "gear",
    "Funcionários": "people", "Pró-labore": "person", "Terceiros & Freelas": "briefcase", "Encargos": "shield",
    "DAS / Simples": "gov", "Outros impostos & Taxas": "receipt",
    "Aluguel & Condomínio": "store", "Contas (luz, água, internet)": "bolt",
    "Anúncios online": "megaphone", "Materiais & Brindes": "gift",
    "Software & Assinaturas": "code", "Site & Domínio": "globe",
    "Contabilidade": "calc", "Jurídico & Consultoria": "scale",
    "Tarifas & Maquininha": "pos", "Juros & Empréstimos": "percent",
    "Serviços prestados": "briefcase", "Aportes & Empréstimos": "bank",
  };
  const CAT = {
    "Alimentação": "food", "Saúde": "health", "Transporte": "transport", "Moradia": "home", "Contas & Assinaturas": "bills",
    "Lazer": "fun", "Compras": "shop", "Cuidados pessoais": "care", "Educação": "edu", "Pets": "pet", "Financeiro": "money",
    "Doações": "heart", "Família": "people", "Impostos & Documentos": "gov", "Seguros": "shield", "Transferências": "arrows", "Outros": "question", "Receitas": "in", "Faturamento": "in",
    "Operação": "box", "Equipe": "people", "Impostos": "gov", "Estrutura": "store", "Marketing": "megaphone", "Tecnologia": "code", "Serviços": "briefcase",
  };

  /* selos de marca: só cor e iniciais (não são os logotipos oficiais) */
  const BRAND = {
    "ifood": ["iF", "#ea1d2c"], "rappi": ["Ra", "#ff441f"], "uber": ["U", "#111111"], "99": ["99", "#ffcc00", "#111"],
    "netflix": ["N", "#b20710"], "spotify": ["S", "#1db954"], "disney": ["D+", "#113ccf"], "prime video": ["pv", "#1a98ff"], "amazon": ["a", "#232f3e"],
    "mercado livre": ["ML", "#ffe600", "#2d3277"], "shopee": ["S", "#ee4d2d"], "shein": ["SH", "#111111"], "magalu": ["M", "#0086ff"],
    "nubank": ["nu", "#820ad1"], "youtube": ["▶", "#ff0000"], "apple": ["", "#111111"], "google": ["G", "#4285f4"],
    "mcdonald's": ["M", "#da291c", "#ffc72c"], "burger king": ["BK", "#d62300"], "starbucks": ["S", "#00704a"],
    "carrefour": ["C", "#1e5bc6"], "drogasil": ["D", "#e30613"], "shell": ["S", "#ffd500", "#dd1d21"], "ipiranga": ["ip", "#f7d117", "#0043a5"],
    "vivo": ["V", "#660099"], "claro": ["C", "#da291c"], "tim": ["T", "#004691"], "sabesp": ["S", "#0073bc"], "enel": ["e", "#008c5a"],
  };

  const svg = (name, cls = "") => {
    const d = I[name] || I.question;
    return `<svg class="lxi ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  };
  const nameFor = it => SUB[it.sub] || CAT[it.cat] || (it.tipo == "receita" ? "in" : "question");
  const brandOf = desc => { const k = String(desc || "").toLowerCase().replace(/^pix · /, "").trim(); return BRAND[k] ? BRAND[k] : null };

  /* selo pronto: color = cor da categoria (a do parser) */
  function forItem(it, color) {
    const b = brandOf(it.desc);
    if (b) return `<span class="lxb brand" style="--bc:${b[1]};--bt:${b[2] || "#fff"}">${b[0] ? `<b>${b[0]}</b>` : svg("shop")}</span>`;
    return `<span class="lxb" style="--ic:${color || "#7d847f"}">${svg(nameFor(it))}</span>`;
  }
  const forCat = (cat, color) => `<span class="lxb" style="--ic:${color || "#7d847f"}">${svg(CAT[cat] || "question")}</span>`;

  window.LaxIcons = { svg, forItem, forCat, nameFor, names: Object.keys(I), SUB, CAT };
})();
