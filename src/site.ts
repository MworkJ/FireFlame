// Settings for the whole site. Change them here, not in the components.
export const site = {
  // Where the sign-up form sends emails: our own function, which saves them in MongoDB.
  // Until the database is connected, the form points people to Instagram.
  signupUrl: import.meta.env.VITE_SIGNUP_URL ?? '/api/subscribe',

  // Needed before you collect emails. The footer link shows once this is filled in.
  privacyUrl: '',

  instagram: 'https://www.instagram.com/playlapet',
  instagramMessage: 'https://ig.me/m/playlapet',
  youtube: 'https://www.youtube.com/@playlapet',
}
