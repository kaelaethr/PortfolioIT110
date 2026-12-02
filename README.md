# KaeloSpace: JSON-Driven Personal Portfolio

**Author:** Khaiel Aldren A. Nasani
**Course:** IT 110 Final Project

A personal portfolio that presents my profile, skills, projects, education, and
contact links. All of the content lives in one JSON file. When the page opens,
JavaScript fetches that file and builds every section from it, so updating the
portfolio means editing the JSON, never the HTML.

- **Repository:** https://github.com/kaelaethr/REPOSITORY-NAME
- **Live site:** https://kaelaethr.github.io/REPOSITORY-NAME/

## Technologies

- HTML5 with semantic elements: `header`, `nav`, `main`, `section`, `article`, `footer`, and `dialog`
- CSS3 with Grid, Flexbox, custom properties, and media queries
- Vanilla JavaScript: `fetch()`, `async`/`await`, `try`/`catch`, array methods, DOM manipulation, `IntersectionObserver`, and the Canvas 2D API
- JSON as the single content source
- GitHub Pages for hosting

No frameworks or libraries are used.

## Features

**Data and rendering**

- Loads `data/portfolio.json` with `fetch()`, checks `response.ok`, and parses it with `response.json()`
- Builds the navigation, hero, about, skills, projects, education, contact, and footer from the JSON
- Shows a loading spinner while the data loads, and a readable error message with a **Try again** button if it fails

**Interactive features**

1. **Mobile menu:** a menu button opens and closes the navigation on small screens
2. **Active navigation:** the menu highlights the section currently on screen
3. **Project filter:** buttons show all projects, or only Development, Video, or Design
4. **Project viewer:** a dialog shows a project's full details, with Previous and Next buttons and arrow-key support
5. **Scroll progress and back to top:** a line at the top shows how far down the page you are, and a button returns to the top
6. **Copy email:** copies the email address with one click
7. **Music toggle:** plays or pauses background music
8. **Scroll reveal:** sections fade in as they scroll into view
9. **Animated background:** a starfield and a black hole drawn with the Canvas API, which stays still for visitors who prefer reduced motion

## Folder structure

```
├── index.html          Page structure with empty placeholders
├── README.md
├── data/
│   └── portfolio.json  All portfolio content
├── css/
│   └── style.css       Styles and responsive layout
├── js/
│   └── script.js       Loading, rendering, and interactive features
├── images/             Profile and project images
└── audio/              Background music
```

## Run it locally

`fetch()` doesn't work when `index.html` is opened directly from the disk, so
use a local server:

- **VS Code:** install the Live Server extension, then right-click `index.html` and choose **Open with Live Server**
- **Python:** run `python -m http.server` in this folder and open http://localhost:8000

## Add a project

Add an object to the `projects` array in `data/portfolio.json`, save, and
refresh the page. No HTML or JavaScript changes are needed.

```json
{
  "title": "Project title",
  "category": "Development",
  "description": "What the project is and what I did on it.",
  "image": "images/project12.jpg",
  "imageAlt": "A description of the image for screen readers.",
  "technologies": ["HTML", "CSS", "JavaScript"],
  "link": "https://github.com/kaelaethr/project"
}
```

A new `category` gets its own filter button automatically. `role`, `status`,
and `linkLabel` are optional.

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Desktop view](screenshots/desktop.png) | ![Mobile view](screenshots/mobile.png) |

## Credits

- Fonts: [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) from Google Fonts
- Icons: GitHub and LinkedIn marks drawn as inline SVG
- The design is based on my own KaeloSpace portfolio
