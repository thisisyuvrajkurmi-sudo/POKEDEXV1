# Pokédex (fan project, personal non-commercial use)
Plain HTML/JS. No build step. No API keys. Data and artwork load from PokéAPI at runtime.
Pokémon is owned by Nintendo, Game Freak and The Pokémon Company.

Run locally: `npx serve`.
GitHub: new repository, "uploading an existing file", drag in the unzipped files, commit.
Vercel: Add New > Project > import the repo > Framework "Other" > Deploy.
Camera: needs https (Vercel provides it). Allow the permission when asked.
Recognition: runs on your phone using mintucode/pokemon-image-recognition from Hugging Face. No key. First scan downloads about 100 MB.
Android install: open the site in Chrome > menu > Install app. iOS: Safari > Share > Add to Home Screen.
