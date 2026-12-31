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
3. **Network Access:** allow `0.0.0.0/0`. Netlify's servers have no fixed address, so the username and
   password are what protect the database. Use that password nowhere else.
4. **Connect > Drivers:** copy the connection string and put the user's name and password in it.

## Put it online (Netlify)

The sign-up form needs a host that runs functions, so uploading only `dist/` is not enough.

1. Put this project in a GitHub repository and import it in Netlify. The settings are read from `netlify.toml`.
2. In the site's environment variables, add `MONGODB_URI` with the connection string. Mark it as secret.
3. Deploy again, then join the list on the live site with your own email. It should appear in Atlas under
   `fireflame` > `subscribers`.
4. Add the domain fireflame.games under Domain management.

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
2. **Privacy page:** write one and put its address in `privacyUrl` in `src/site.ts`. The footer link then shows.
3. **Rules video:** copy the video to `public/lapet/video/how-to-play.mp4`. The video section on the Lapet! page
   stays hidden until it is there.
