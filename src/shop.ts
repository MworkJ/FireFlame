// What the order page sells. The server uses these numbers too, so nobody can change the price in their browser.
export const shop = {
  // Real payments stay off until this is true, whatever keys are in Cloudflare.
  // Before turning it on: set the real price and delivery charge, and fill in src/business.ts.
  open: false,

  product: 'Lapet!',
  price: 1, // rupees per box, tax included. 1 is only for testing
  delivery: 0, // rupees per order
  most: 5, // boxes in one order
  dispatch: 'We’ll send it within 3 working days.', // for pre-orders, say when it ships
}

export const totalFor = (boxes: number) => boxes * shop.price + shop.delivery
export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

export const states = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']
