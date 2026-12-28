const fries = 'Incluye cono de papas fritas de 250 g.';
const share = 'Sándwich de milanesa en pan casero. Incluye papas fritas para compartir.';

export const catalog = [
  {
    name: 'Sandubas',
    products: ([
      ['Clásico', 9500, 'Pan, mayonesa de la casa, milanesa, queso, jamón, lechuga, tomate y huevo frito.'],
      ['Roquefort', 10500, 'Pan, mayonesa, milanesa, queso, roquefort, rúcula, tomate y morrones asados.'],
      ['Criollo', 10500, 'Pan, milanesa, muzzarella, tomate, salsa criolla de la casa, parmesano, mayonesa y ají picante.'],
      ['Cheddar y bacon', 10500, 'Pan, milanesa, cheddar x4, panceta crocante, ketchup, mostaza y mayonesa.'],
    ] as const).map(([title, price, description]) => [title, price, description + ' ' + fries] as const),
  },
  {
    name: 'Hamburguesas',
    products: ([
      ['Clásica', 9500, 'Pan brioche, mayonesa, medallón, queso, jamón, lechuga, tomate y huevo frito.'],
      ['Doble clásica', 10500, 'Pan brioche, mayonesa, doble medallón, queso, jamón, lechuga, tomate y huevo frito.'],
      ['Chesseburger', 11000, 'Pan brioche, doble medallón, cheddar x4 y mayonesa.'],
      ['Chessebacon', 12000, 'Pan brioche, doble medallón, cheddar x4, panceta crocante y mayonesa.'],
      ['Americana', 12500, 'Pan brioche, doble medallón, cheddar x4, lechuga, cebolla brunoise, ketchup, pepinillos y mayonesa La25.'],
      ['Criolla', 12500, 'Pan brioche, doble medallón, muzzarella, rúcula, tomate, salsa criolla de la casa, parmesano y mayonesa.'],
      ['Caramelizada', 12500, 'Pan brioche, doble medallón, cheddar x4, panceta crocante, cebolla blanca caramelizada con miel y mayonesa.'],
      ['Picante', 12000, 'Pan brioche, doble medallón, muzzarella, morrones asados, mayonesa picante y papas pay.'],
      ['4 quesos', 13000, 'Pan brioche, doble medallón, muzzarella, roquefort, cheddar, parmesano, aros de cebolla morada y mayonesa.'],
      ['Guacamole', 13500, 'Pan brioche, doble medallón, muzzarella, tomate, guacamole, aros de cebolla morada, huevo frito y mayonesa.'],
      ['La 25 doble', 15000, 'Pan brioche, doble medallón, cheddar x4, jamón x2, lechuga, tomate, cebolla caramelizada, huevo frito, papas pay y mayonesa alioli.'],
    ] as const).map(([title, price, description]) => [title, price, description + ' ' + fries] as const),
  },
  {
    name: 'Papas fritas',
    products: [
      ['Adicional chico', 3000, 'Cono chico adicional de papas fritas.'],
      ['Adicional grande', 4000, 'Cono grande adicional de papas fritas.'],
      ['Grandes tradicionales', 9500, 'Papas fritas tradicionales.'],
      ['Cheddar y bacon', 11500, 'Papas fritas con cheddar, panceta crocante y cebolla de verdeo.'],
      ['4 quesos', 13000, 'Papas fritas con cheddar, muzzarella, roquefort y parmesano.'],
      ['Salchipapas con cheddar', 14000, 'Papas fritas con cheddar, salchicha, aderezos y queso parmesano.'],
      ['Salchipapas con muzzarella', 14000, 'Papas fritas con muzzarella, salchicha, aderezos y queso parmesano.'],
    ] as const,
  },
  {
    name: 'Sandwiches',
    products: ([
      ['Clásico', 22000, 20000, 'Pan casero, mayonesa de la casa, milanesa, queso, jamón, lechuga, tomate y huevo frito.'],
      ['Roquefort', 24000, 22000, 'Pan casero, mayonesa, milanesa, queso, roquefort, rúcula, tomate y morrones asados.'],
      ['Criollo', 24000, 22000, 'Pan casero, milanesa, muzzarella, tomate, rúcula, salsa criolla de la casa, parmesano, mayonesa y ají picante.'],
      ['Cheddar y bacon', 24000, 22000, 'Pan casero, milanesa, cheddar, cebolla caramelizada, panceta crocante, ketchup, mostaza y mayonesa.'],
    ] as const).flatMap(([title, meat, chicken, description]) => [
      [title + ' de carne', meat, description + ' ' + share] as const,
      [title + ' de pollo', chicken, description + ' ' + share] as const,
    ]),
  },
  {
    name: 'Cajas',
    products: [
      ['Cajita 2 personas', 20000, '2 chesseburguers simples, nuggets de pollo, milanesitas de pollo, papas fritas y pileta de cheddar.'],
      ['Cajita 3 personas', 25000, '3 chesseburguers simples, nuggets de pollo, milanesitas de pollo, papas fritas y pileta de cheddar.'],
    ] as const,
  },
  {
    name: 'Empanadas',
    products: [
      ['Empanadas de carne', 15000, 'Empanadas de carne al estilo salteño con salsita picante y limón.'],
    ] as const,
  },
  {
    name: 'Pizzas',
    products: [
      ['Muzzarella', 12000, 'Salsa, muzzarella, orégano y aceitunas.'],
      ['Especial', 14000, 'Salsa, muzzarella, jamón, morrones, huevo duro, orégano y aceitunas.'],
      ['Fugazzeta', 14000, 'Muzzarella, cebolla, orégano y aceitunas.'],
      ['Napolitana', 14000, 'Salsa, muzzarella, tomates, pesto, orégano, aceitunas y parmesano.'],
      ['Jamón y morrones', 16000, 'Salsa, muzzarella, jamón, morrones asados, orégano, aceitunas y parmesano.'],
      ['4 quesos', 16500, 'Salsa, muzzarella, roquefort, parmesano, cremoso, orégano y aceitunas.'],
      ['Calabresa', 17000, 'Salsa, muzzarella, calabresa, orégano, aceitunas y parmesano.'],
      ['Peperoni', 17000, 'Salsa, muzzarella, peperoni, orégano, aceitunas y parmesano.'],
      ['Rúcula y crudo', 16500, 'Salsa, muzzarella, rúcula, jamón crudo, parmesano, orégano y aceitunas.'],
      ['Palmitos', 19500, 'Salsa, muzzarella, jamón, palmitos, salsa golf, orégano, aceitunas y parmesano.'],
      ['Anchoas', 19500, 'Salsa, muzzarella, anchoas, morrones asados, orégano y aceitunas.'],
    ] as const,
  },
] as const;

export const extras = [
  { title: 'Carne extra', price: 2000 },
  { title: 'Huevo frito', price: 1500 },
  { title: 'Dip / salsita extra', price: 1000 },
  { title: 'Lata de gaseosa', price: 2000 },
  { title: 'Extra salsa picante', price: 3000, category: 'Empanadas' },
  { title: 'Papas fritas en los bordes de tu pizza', price: 3000, category: 'Pizzas' },
] as const;

export const banners = [
  {
    "title": "Hamburguesas",
    "description": "Todas incluyen cono de papas fritas de 250 g.",
    "image": "https://res.cloudinary.com/dwqxdensk/image/upload/v1798460043/la25_admin_gallery/hamburguesas_1798460041632.jpg"
  },
  {
    "title": "Pizzas",
    "description": "Pedí miti-miti. Elegí tus favoritos.",
    "image": "https://res.cloudinary.com/dwqxdensk/image/upload/v1798460045/la25_admin_gallery/pizzas_1798460044421.webp"
  },
  {
    "title": "Empanadas",
    "description": "De carne al estilo salteño, con salsita picante y limón.",
    "image": "https://res.cloudinary.com/dwqxdensk/image/upload/v1798460046/la25_admin_gallery/empanadas_1798460045802.webp"
  }
] as const;
