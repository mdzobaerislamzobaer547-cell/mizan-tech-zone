import html2canvas from 'html2canvas';

export const generateReceipt = async (order: any, customerName: string) => {
  // Create a hidden container for the receipt
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '576px'; // Matches 576 dots/line of the Xprinter XP-A160H
  container.style.backgroundColor = 'white';
  container.style.color = 'black';
  container.style.padding = '24px';
  container.style.fontSize = '18px'; // Scaled up for 576px width
  container.style.lineHeight = '1.4';
  container.style.fontFamily = "'Courier New', Courier, monospace";

  const paymentMethod = order.customer_details?.paymentMethod || 'Cash On Delivery';
  const digitalProvider = order.customer_details?.digitalProvider;
  const displayPayment = digitalProvider ? `${paymentMethod} (${digitalProvider})` : paymentMethod;

  const subtotal = order.subtotal || order.total;
  const discount = order.discount || 0;
  const grandTotal = order.total;
  const paidAmount = order.paid !== undefined ? order.paid : (order.customer_details?.paymentMethod === 'Cash On Delivery' ? 0 : grandTotal);

  // Build the HTML content
  container.innerHTML = `
    <div style="text-align: center; margin-bottom: 12px;">
      <h1 style="font-family: Arial, sans-serif; font-size: 32px; font-weight: bold; margin: 0;">Mizan Tech Zone</h1>
      <p style="font-family: Arial, sans-serif; font-size: 18px; margin: 4px 0;">Nowduli Bazar, Atrai, Naogaon</p>
      <p style="font-family: Arial, sans-serif; font-size: 18px; margin: 4px 0;">Phone: 01304667755</p>
    </div>

    <div style="border-top: 3px solid black; margin: 12px 0;"></div>

    <div style="margin-bottom: 18px; font-size: 18px;">
      <p style="margin: 4px 0;">Date: ${new Date(order.created_at).toLocaleString()}</p>
      <p style="margin: 4px 0;">Bill No: ${order.id.substring(0, 8).toUpperCase()}</p>
      <p style="margin: 4px 0;">Customer: ${customerName}</p>
      <p style="margin: 4px 0;">Payment: ${displayPayment}</p>
      ${order.customer_details?.transactionId ? `<p style="margin: 4px 0;">Trx ID: ${order.customer_details.transactionId}</p>` : ''}
    </div>

    <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 16px;">
      <thead>
        <tr style="border-top: 2px solid black; border-bottom: 2px solid black;">
          <th style="text-align: left; padding: 6px 0; font-family: Arial, sans-serif; font-weight: bold;">Product</th>
          <th style="text-align: center; padding: 6px 0; font-family: Arial, sans-serif; font-weight: bold;">Qty</th>
          <th style="text-align: center; padding: 6px 0; font-family: Arial, sans-serif; font-weight: bold;">Price</th>
          <th style="text-align: center; padding: 6px 0; font-family: Arial, sans-serif; font-weight: bold;">War.</th>
          <th style="text-align: right; padding: 6px 0; font-family: Arial, sans-serif; font-weight: bold;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${order.items.map((item: any) => {
          const name = item.name || '';
          const id = item.productId || 'N/A';
          const displayProduct = name.length <= 20 ? name : `ID: ${id}`;
          return `
            <tr>
              <td style="text-align: left; padding: 6px 0;">${displayProduct}</td>
              <td style="text-align: center; padding: 6px 0;">${item.quantity}</td>
              <td style="text-align: center; padding: 6px 0;">${item.price}</td>
              <td style="text-align: center; padding: 6px 0;">${item.warranty || 'N/A'}</td>
              <td style="text-align: right; padding: 6px 0;">${item.price * item.quantity}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
      <tfoot>
        <tr style="border-top: 2px solid black;">
          <td colspan="5"></td>
        </tr>
      </tfoot>
    </table>

    <div style="margin-bottom: 30px; font-size: 18px;">
      <div style="display: flex; justify-content: space-between; margin: 4px 0;">
        <span>Subtotal:</span>
        <span>${subtotal}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 4px 0;">
        <span>Discount:</span>
        <span>${discount}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 4px 0;">
        <span>Grand Total:</span>
        <span>${grandTotal}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 4px 0;">
        <span>Paid:</span>
        <span>${paidAmount}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 8px 0; font-weight: bold;">
        <span>${paidAmount >= grandTotal ? 'Return:' : 'Due:'}</span>
        <span>${paidAmount >= grandTotal ? (paidAmount - grandTotal) : (grandTotal - paidAmount)} BDT</span>
      </div>
    </div>

    <div style="text-align: center; font-family: Arial, sans-serif; font-size: 18px; margin-top: 30px;">
      <p>Thank you for your purchase!</p>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2, // High resolution for thermal printing
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const link = document.createElement('a');
    link.href = imgData;
    link.download = `Receipt-${order.id.substring(0, 8)}.jpg`;
    link.click();
  } catch (error) {
    console.error('Error generating receipt image:', error);
  } finally {
    document.body.removeChild(container);
  }
};
