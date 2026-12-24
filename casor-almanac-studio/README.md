# CASOR Almanac Studio

Edit the CASOR UNIZIK almanac in the browser: pictures, words, dates, calendar, colours, background and arrangement. Download the result as PNG or PDF.

## Arrangements and frames
**Arrange** offers 16 layouts and a Custom mode, all on the same paper size. Pictures and calendar stay fixed in layouts 1 to 16; in Custom the two side pictures and six guests can also be moved and resized. In Custom, drag a block to move it and drag its bottom right corner to resize it.

**Frames** offers circle, square, rounded square, tall rectangle or your own imported frame, for everyone or (under **Pictures**) one person.

**Dates** sets table writing size, column alignment, widths and divider lines. **Words** sets writing size per section and shows or hides sections. **Effects** adds shadows and glow. **Add more** replaces logos and adds your own words or pictures.

## Try it
Unzip and double-click `index.html`. No installation is needed.

## Put it on GitHub
1. Create a new repository (a **private** one is recommended, see Privacy).
2. Upload everything inside this folder, keeping the folders. `index.html` must be at the top level.
3. With git: `git init && git add . && git commit -m "Almanac studio" && git branch -M main && git remote add origin YOUR_REPO_URL && git push -u origin main`

## Put it on Vercel
1. On vercel.com choose **Add New > Project** and import the repository.
2. Framework preset: **Other**. Leave the build settings as they are, then press **Deploy**.

## GitHub Pages (optional)
Settings > Pages > Source: **GitHub Actions**. Private repositories need a paid GitHub plan for Pages. If you only use Vercel, delete the `.github` folder.

## Where things live
| Path | Contents |
| --- | --- |
| `src/*.ts` | TypeScript source |
| `js/*.js` | Compiled JavaScript the page runs |
| `css/styles.css` | Design of the editor |
| `assets/assets.js` | Photos, frames, logos and background from the PDF |
| `fonts/` | Poppins (SIL Open Font License) |

After editing a `.ts` file run `npm install` then `npm run build`, and commit the `js` folder.

## Editing and saving
Changes are saved in the browser you are using. Visitors edit their own copy and cannot change what others see. To move work to another device use **Save project file** then **Open project file**. To change what every visitor starts with, edit `src/data.ts` and rebuild.

## Privacy
This project contains people's photos, phone numbers and account details. Anyone with the website address can see them. Get permission before publishing.
