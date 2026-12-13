export function buildWhatsAppUrl(phone: string, message: string): string | null {
  let normalizedPhone = phone.replace(/\D/g, "");
  if (normalizedPhone.length === 10 && /^(97|98)/.test(normalizedPhone)) {
    normalizedPhone = `977${normalizedPhone}`;
  }
  if (normalizedPhone.length < 10) return null;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export function createWhatsAppProductInquiryUrl(phone: string, product: { id: string; name: string; price: number; brand: string }): string | null {
  return buildWhatsAppUrl(phone, `Namaste! I want to inquire about ${product.name} (NPR ${product.price.toLocaleString()}).`);
}

export function buildOrderWhatsAppMessage(order: {
  id: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
}): string {
  const itemLines = order.items
    .map((item) => `• ${item.name} × ${item.quantity} — NPR ${(item.price * item.quantity).toLocaleString()}`)
    .join("\n");
  return [
    `Namaste! I would like to confirm my order ${order.id}.`,
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    order.email ? `Email: ${order.email}` : "",
    `Delivery: ${order.address}, ${order.city}`,
    "Items:",
    itemLines,
    `Subtotal: NPR ${order.subtotal.toLocaleString()}`,
    `Delivery fee: ${order.deliveryFee ? `NPR ${order.deliveryFee.toLocaleString()}` : "FREE"}`,
    `Total: NPR ${order.total.toLocaleString()}`,
  ].filter(Boolean).join("\n");
}

export function createWhatsAppOrderUrl(phone: string, order: {
  orderId: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  notes?: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
}): string | null {
  return buildWhatsAppUrl(phone, [
    `New order ${order.orderId}`,
    `Name: ${order.customerName}`,
    `Customer phone: ${order.phone}`,
    order.email ? `Email: ${order.email}` : "",
    `Delivery: ${order.address}, ${order.city}`,
    order.notes ? `Note: ${order.notes}` : "",
    "Items:",
    ...order.items.map((item) => `• ${item.name} × ${item.quantity} — NPR ${(item.price * item.quantity).toLocaleString()}`),
    `Subtotal: NPR ${order.subtotal.toLocaleString()}`,
    `Delivery fee: ${order.deliveryFee ? `NPR ${order.deliveryFee.toLocaleString()}` : "FREE"}`,
    `Total: NPR ${order.grandTotal.toLocaleString()}`,
  ].filter(Boolean).join("\n"));
}
