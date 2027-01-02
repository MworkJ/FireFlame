# fireflame.games

The Fireflame homepage in React (Vite + TypeScript), with the Lapet! page at `/lapet/`.

## Run it

You need Node 22 or newer.

    npm install
    npm run dev       # work on it locally
    npm run build     # makes the finished site in dist/

`npm run dev` shows the pages only. To try the sign-up form as well, copy `.env.example` to `.env`,
fill it in and run `npm run dev:full`.

## Connect MongoDB

1. In MongoDB Atlas, create a free cluster, or use one you already have.
2. **Database Access:** add a user just for this site, with a generated password made of letters and
   numbers, and the role `readWrite` on the database `fireflame` only.
3. **Network Access:** allow `0.0.0.0/0`. Cloudflare connects from changing addresses, so the username and
   password are what protect the database. Use that password nowhere else.
4. **Connect > Drivers:** copy the connection string and put the user's name and password in it.

## Put it online (Cloudflare)

The Worker `fireflame-games` is connected to this repository: every push to `main` builds the site and puts it
online. If it isn't connected yet, open the Worker in Cloudflare, then **Settings > Builds > Connect**, and use:

- Branch: `main`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

To connect the database, add `MONGODB_URI` under the Worker's **Settings > Variables and Secrets**, as type
**Secret**, or run `npx wrangler secret put MONGODB_URI`. Never put the connection string in this repository.

To deploy from your own computer instead: `npm install`, `npx wrangler login`, `npm run deploy`.

**Check it:** join the list on the live site with your own email. Within a minute it should appear in Atlas
under `fireflame` > `subscribers`.

**If it doesn't appear,** run `npx wrangler tail`, then sign up again and read the message:

- `MongoDB not reached`: check the connection string and Network Access in Atlas.
- `Exceeded CPU`: the login to MongoDB is too heavy for Cloudflare's free plan. Nothing is lost, and the
  emails wait and are tried again every five minutes, but the Workers Paid plan is what fixes it.

**Your domain:** fireflame.games and www.fireflame.games are attached to the Worker in Cloudflare.

## How sign-up works

`worker/index.ts` checks the email, then `worker/mailing-list.ts` saves it at Cloudflare at once and copies it
to MongoDB a few seconds later. If MongoDB can't be reached, it keeps the email and tries again every five minutes.

## How orders work

The order page is at `/order/`. Nothing links to it yet. It needs two secrets in Cloudflare, `RAZORPAY_KEY_ID` and
`RAZORPAY_KEY_SECRET`. Without them it says orders aren't open. With test keys it shows a test notice and takes no money.
Prices, delivery and the on/off switch are in `src/shop.ts`.

`worker/orders.ts` writes each order down at Cloudflare, opens it with Razorpay, and checks Razorpay's signature
when the person pays. If they close the page too early, it asks Razorpay again for up to five days. Paid orders are
copied to MongoDB under `fireflame` > `orders`. Test orders there have `test: true`.

**Before real orders:** set the price in `src/shop.ts`, fill in `src/business.ts`, connect MongoDB, set up order
confirmation emails (the Terms promise one), put Razorpay's live keys in Cloudflare, then set `open: true`.

## Use the list

MongoDB keeps the emails but does not send any. When you are ready to write to people, run
`npm run export-emails` to save them to `subscribers.csv`, then import that into an email service.
Every message must carry the person's own link from the `unsubscribe` column. Opening it and pressing
the button deletes their email. Export again before each mailing, so nobody who left gets a message.

## Change it

- **Add a game:** put its pictures in `src/assets/`, then add it to the list in `src/games.ts`.
  One game gets the big space. From the second game on, the homepage switches to a row for each kind of game.
- **Give a game its page:** put it in `public/<slug>/index.html`, as with `public/lapet/`.
- **Start pre-orders or sales:** in `src/games.ts`, change `status` to `preorder` or `buy`,
  then fill in `price`, `buyUrl` and `ships`. The sign-up text in `src/components/Signup.tsx` is about the
  early price, so update it at the same time.
- **Feature another game at the top:** put it first in the list. The card wall and the line under the name
  are Lapet!'s own, so they need changing in `CardWall.tsx` and `Hero.tsx`.

## Before launch

1. **Sign-up:** connect MongoDB, as above. Until then the form says the list isn't open and points to Instagram.
2. **Business details:** before taking payments, fill in the name, address, phone and grievance officer in
   `src/business.ts`. They then show on the policy pages. The wording is in `src/policies.ts`.
3. **Rules video:** copy the video to `public/lapet/video/how-to-play.mp4`. The video section on the Lapet! page
   stays hidden until it is there.
