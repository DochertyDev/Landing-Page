<p align="center">
  <a href="https://dochertydev.github.io/Landing-Page/">
    <img src="images/folder.svg" width="112" alt="Sean Docherty’s portfolio">
  </a>
</p>

# Sean Docherty’s portfolio

[Explore the live portfolio](https://dochertydev.github.io/Landing-Page/) · [View the mobile screenshot](images/Mobile.png)

[![Full desktop portfolio with Experience, Personal projects, Certifications and Testimonial collapsed](images/LandingPageScreenshot.png)](https://dochertydev.github.io/Landing-Page/)

## Run locally

Open `index.html` or run `python3 -m http.server 3000` from the repository and visit [localhost](http://localhost:3000/). No build step is required.

## Update the projects

Each article in `.projects` in `index.html` supplies its own copy, repository link and static preview. Reorder whole articles to change the lineup. Keep the description IDs stable for shared links. The project tabs use `data-label`. Keep it short enough for a narrow screen.

For motion, register a drawing function in `demos.js` and put its key in `data-demo`. The function receives an eight-second loop as a fraction from 0 to 1. Use `data-caption` for the short caption. The preview image’s alt text also describes the canvas. Keep the preview meaningful when motion is unavailable. See [visual sources](images/projects/SOURCES.md).

`portfolio.js` shares one canvas across the projects. Automatic previews stop at the poster frame (3,600 ms by default, overridden by `data-poster-ms`, keep it under five seconds). Selecting a tab loops its demo. Reduced motion always shows the poster frame. Without a matching renderer the static preview remains visible. Without JavaScript the folder shows all projects.
