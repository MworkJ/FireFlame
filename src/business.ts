// Facts shown on the Contact, Shipping, Refunds, Terms and Privacy pages. Change them here.
// The live build stops while anything here is empty, so unfinished pages can't go online.
export const business = {
  owner: '', // legal name: your own name, or the registered business name
  address: '', // full postal address with PIN code. Customers and the payment gateway both see it
  phone: '', // with country code, for example '+91 98765 43210'
  complaints: '', // the person who answers complaints. This can be the owner
  email: 'support@fireflame.games',

  deliverTo: 'anywhere in India',
  dispatch: '3 working days',
  delivery: '4 to 8 working days',
  returnDays: 7, // days after delivery to report a problem or return an unopened game
  refundDays: '5 to 7 working days',
  court: 'Surat, Gujarat',
  updated: '1 January 2027',
}

export const missing = Object.entries(business).filter(([, v]) => v === '').map(([k]) => k)
