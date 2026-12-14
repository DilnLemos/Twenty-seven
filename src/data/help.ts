/**
 * Contenido de "Cómo comprar" y preguntas frecuentes.
 * TODO lo de aquí es de EJEMPLO y está por confirmar con el dueño.
 */
export const howToBuy = [
  {
    icon: 'pay',
    title: 'Pagos',
    text: 'Transferencia, Nequi/Daviplata o efectivo en tienda. Te enviamos los datos de pago oficiales solo por el WhatsApp de la tienda.',
  },
  {
    icon: 'credit',
    title: 'Sistecrédito',
    text: 'Compra hoy y paga en cuotas con Sistecrédito, sujeto a aprobación. Pregúntanos por WhatsApp o en tienda.',
  },
  {
    icon: 'cash',
    title: 'Contra entrega',
    text: 'Pagas cuando recibes el pedido, en ciudades con cobertura de la transportadora. Puede tener un costo adicional.',
  },
  {
    icon: 'truck',
    title: 'Envíos a todo el país',
    text: 'Despachamos a cualquier ciudad de Colombia. Valor y tiempo según destino; normalmente 1 a 4 días hábiles.',
  },
  {
    icon: 'tag',
    title: 'Apartado',
    text: 'Aparta tu producto con un abono y termina de pagarlo en el plazo acordado. Pregunta condiciones.',
  },
  {
    icon: 'ruler',
    title: 'Verificación de talla',
    text: 'Mándanos una foto de la etiqueta interna de un zapato que te quede bien y te confirmamos la talla exacta antes de enviar.',
  },
] as const;

export const faq = [
  {
    q: '¿Los precios de la página son finales?',
    a: 'En productos "Entrega inmediata" sí, salvo error. En "Bajo pedido" el precio es "desde" y lo confirmamos con el proveedor antes de que pagues.',
  },
  {
    q: '¿Cuánto se demora un encargo?',
    a: 'Calzado AAA, aproximadamente 3 días hábiles; originales, aproximadamente 7. Cuenta desde que confirmamos disponibilidad y precio. Te avisamos por WhatsApp en cada paso.',
  },
  {
    q: '¿Tengo que pagar anticipo en los encargos?',
    a: 'No. Primero te confirmamos disponibilidad, precio y tiempo de entrega por WhatsApp, y recién ahí decides.',
  },
  {
    q: '¿Puedo cambiar la talla?',
    a: 'Sí, dentro de los primeros días y con el producto sin uso y con etiquetas. Los costos de envío del cambio corren por cuenta del cliente (condición de ejemplo).',
  },
  {
    q: '¿Cómo sé que es la tienda oficial?',
    a: 'El único número oficial es el que aparece en esta página. Nunca pedimos pagos a cuentas personales por otros números.',
  },
  {
    q: '¿Hacen envíos fuera del Valle?',
    a: 'Sí, a todo el país. El costo depende de la ciudad y de si eliges contra entrega.',
  },
] as const;
