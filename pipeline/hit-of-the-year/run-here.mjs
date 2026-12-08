// Imported first by every pipeline step: makes relative paths ("data/pool.json", "artists-sk.txt")
// resolve inside pipeline/hit-of-the-year, no matter where the script is started from.
process.chdir(new URL(".", import.meta.url).pathname);
