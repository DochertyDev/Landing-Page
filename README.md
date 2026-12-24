<p align="center">
  <a href="https://dochertydev.github.io/Landing-Page/">
    <img src="images/folder.svg" width="112" alt="Sean Docherty’s portfolio">
  </a>
</p>

# Sean Docherty’s portfolio

[Explore the live portfolio](https://dochertydev.github.io/Landing-Page/) · [View the mobile screenshot](images/Mobile.png)

[![Portfolio with the Personal projects folder open to RedactFlow](images/LandingPageScreenshot.png)](https://dochertydev.github.io/Landing-Page/)

## Run locally

Open `index.html` or run `python3 -m http.server 3000` from the repository and visit [localhost](http://localhost:3000/). No build step is required.

## Update the projects

Each article in `.projects` in `index.html` contains the project copy, links and static illustration. Reorder whole articles to change the featured projects. The first four use their short `data-label` names in the selector. The rest appear under More projects. Keep existing description IDs stable for shared links.

An optional `data-demo` key connects an article to a renderer in `demos.js`. Leave it out for a static illustration. `portfolio.js` handles selection, visibility and motion preferences. Without JavaScript, all nine projects are available in the folder.
