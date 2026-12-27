# Pokédex (fan project, personal non-commercial use)
Plain HTML/JS. No build step. Scanning needs a free Gemini key. Data and artwork load from PokéAPI at runtime.
Pokémon is owned by Nintendo, Game Freak and The Pokémon Company.

Run locally: `npx vercel dev` with the key in .env.
GitHub: new repository, "uploading an existing file", drag in the unzipped files, commit.
Vercel: Add New > Project > import the repo > Framework "Other" > Deploy.
Camera: needs https (Vercel provides it). Allow the permission when asked.
Recognition: get a free key at aistudio.google.com. In Vercel > Settings > Environment Variables add GEMINI_API_KEY, then Redeploy. Free-tier images may be used by Google, so do not scan personal photos.
Android install: open the site in Chrome > menu > Install app. iOS: Safari > Share > Add to Home Screen.
