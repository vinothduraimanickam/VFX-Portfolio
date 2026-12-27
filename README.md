# Vinoth Duraimanickam · VFX Portfolio

[Open the portfolio](https://vinothduraimanickam.github.io/VFX-Portfolio/) · [Example project page](https://vinothduraimanickam.github.io/VFX-Portfolio/project.html?id=gdn)

Static HTML, CSS and JavaScript. No package manager, build command, backend or login is needed to view the site. All paths are relative to this folder. The hero and showreel thumbnail are temporary concept art for the layout. They do not depict work on a credited project.

## 1. Preview the website on your computer

1. On GitHub choose **Code → Download ZIP**, then extract the archive.
2. In VS Code choose **File → Open Folder**. Select the folder containing `index.html`.
3. Install **Live Server** by Ritwick Dey from VS Code Extensions.
4. Right-click `index.html` and choose **Open with Live Server**. Keep the server running as you edit.
5. Test a card, **View project**, and the previous and next links. You can also open `project.html?id=gdn` under the same local address.

If Python is installed, you can instead open a terminal in this folder, run `python -m http.server 8000` and open [localhost](http://localhost:8000/). Stop with Ctrl+C. Double-clicking HTML files opens a file URL and can block JSON requests.

## 2. Replace the media

Only publish material you have permission to show. Files and their history in this repository are public. Check your PDF and images for private information first. Filenames are case-sensitive. Keep the extensions shown and export real WebP, JPEG, MP4 or PDF files.

| Local path | What to supply |
| --- | --- |
| `assets/hero/hero.webp` | Replace the full-bleed artwork. Use a wide shot with a dark left half and place the subject near the right third. |
| `assets/showreel/thumbnail.webp` | Replace the preview art. Keep the center clear for the play button. |
| `assets/showreel/showreel.mp4` | Add your reel. H.264 with AAC audio and web fast-start is a good choice. The player loads video on demand. |
| `assets/posters/<id>.jpg` | One portrait poster per film. Use 3:4, for example 900 × 1200. The same file appears on the card, in the dialog and on the detail page. |
| `assets/credit/<id>.jpg` | Optional screenshot of the end credits. Click it in the viewer to read it at full size. |
| `assets/breakdowns/<category>-before.jpg` | Original frame. |
| `assets/breakdowns/<category>-after.jpg` | Finished frame with matching dimensions and framing. |
| `assets/breakdowns/<category>.mp4` | Optional breakdown video. Also works by itself. |
| `assets/profile/profile.webp` | Portrait. Keep your face near the center for small screens. |
| `assets/resume/resume.pdf` | Public resume. Adding it enables preview, open and download. Some mobile browsers require opening the PDF separately. |

For example, upload `assets/posters/madharasi.jpg` and optionally `assets/credit/madharasi.jpg`. See [projects.json](data/projects.json) for every exact name. A folder's `.gitkeep` just keeps that folder in Git. You can leave it in place.

Category names are `object-removal`, `wire-removal`, `rig-removal`, `marker-cleanup`, `reflection-removal` and `beauty-cleanup`. To replace the first slider demo, add both `assets/breakdowns/object-removal-before.jpg` and `assets/breakdowns/object-removal-after.jpg`. Edit labels or text in [breakdowns.json](data/breakdowns.json).

The site checks available media before showing links. On this GitHub Pages address it can read the public repository file list once per page. Locally it uses directory listings where available. Without listings it checks individual paths, so absent optional files may appear as 404 requests in developer tools. All actual media is loaded from the site. If a new file is missing, verify the case, wait for the Pages deployment and refresh.

## 3. Edit your content

In VS Code, save after editing. On GitHub, open a file, choose the pencil, edit it and choose **Commit changes**. In JSON use double quotes, keep commas between entries and omit the final comma.

- **Name, introduction, biography and section labels** — edit [index.html](index.html). The biography is temporary. Shared header and footer text also appears in [project.html](project.html).
- **Projects** — edit [data/projects.json](data/projects.json). Array order controls the grid and previous/next navigation. Keep each id unique and stable so shared URLs still work. Check release years, studio names and roles before sending to recruiters. The supplied list is preserved as entered.
- **Skills** — edit [data/skills.json](data/skills.json). The icon field names an SVG in `assets/icons/` without the extension. Replace the supplied monochrome symbols with your preferred local logos if desired.
- **Experience** — edit [data/experience.json](data/experience.json) in chronological order. A period containing “Present” receives the current position highlight.
- **Statistics and filters** — set each project’s `category` in `data/projects.json` to `Domestic` or `International`. The showreel counters always count the full list. Experience updates by calendar month from March 2023 in Indian time.
- **Contact and social icons** — at the top of [js/main.js](js/main.js), fill in the quoted strings in `contact`. Use an email address, phone with country code, location text and full https:// social profile URLs. Leave private fields blank. The header, footer and contact section update from those values.
- **Colors and type** — see [css/variables.css](css/variables.css). For animation preferences use the device's reduced motion setting.

### Individual project details

Each project has room for a description, responsibilities, software, stills and clips. Replace the corresponding fields inside an existing entry. Keep the other keys. For example, the following shows the format only. Replace the sample words and paths with verified details and actual uploads.

```json
{
  "description": "Your approved project overview",
  "responsibilities": ["Your confirmed task"],
  "software": ["NukeX"],
  "gallery": ["assets/breakdowns/gdn-still-01.jpg"],
  "videos": ["assets/breakdowns/gdn-shot-01.mp4"]
}
```

Leave unknown lists as `[]` and the description as `""`. No software or tasks are automatically attributed to a movie. To link to a project, append `project.html?id=` and the id to the site URL. The card opens a dialog first. Tab moves through controls, Escape closes, and the arrow keys move the comparison sliders.

## 4. Publish to GitHub Pages

1. Open [this repository](https://github.com/vinothduraimanickam/VFX-Portfolio). On a new copy, put the files at the repository root so `index.html` sits right beside `README.md`. Include the asset folders.
2. Choose **Settings → Pages → Build and deployment**.
3. Choose **Deploy from a branch**, select **main** and **/(root)** and click **Save**.
4. Check the **Actions** tab for the Pages deployment. When complete, use **Visit site** on the Pages screen.
5. For each new asset, open its folder on GitHub, choose **Add file → Upload files**, then commit. Use Git for files larger than the web uploader permits. Compress large videos before publishing. Changes committed to main trigger another deployment.

When moving to a different repository or domain, replace the site address in both HTML heads, robots.txt and sitemap.xml. Update the optional repository listing in js/media.js or disable it by setting onPages to false. Update sitemap.xml if you add or change ids. Some social preview crawlers use the default project metadata because this is a static site. A project subdirectory's robots.txt cannot control the domain root.

## Files and dependencies

The five primary scripts handle navigation and contact, animation, projects, comparison galleries and counters. js/media.js shares file checks between the two pages. The local GSAP 3.13.0 distribution includes its license notice and is covered by the [GSAP standard license](https://gsap.com/standard-license/). Local Latin font subsets of Bebas Neue and Inter include their SIL Open Font License notices under assets/fonts.
