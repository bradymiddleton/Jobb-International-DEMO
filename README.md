# Jobb International website demo

A working demo of the redesigned Jobb International site and the three rebuilt company sites:

| Folder | Site | Live domain |
| --- | --- | --- |
| `jobb/` | Jobb International | jobb-international.com |
| `essco/` | Essco Energy Canada | esscoenergy.ca |
| `ss/` | S&S Equipment Inc. | ssequipinc.com |
| `clear/` | Clear Lake Solutions | clearlakesolutions.com |

The root `index.html` opens the Jobb site. In this demo, links between the four sites point to the sibling folders here instead of the live domains, so you can click through everything.

Everything is plain HTML, CSS and JavaScript with self-hosted fonts and photos. There is no build step, database or plugin.

## Publishing with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
3. Choose branch **main** and folder **/ (root)**, then **Save**.

The demo appears at `https://bradymiddleton.github.io/Jobb-International-DEMO/` after a minute or two.

## Not live in the demo

- **Google reviews** (Jobb): the reviews section stays hidden until a Google Places API key and Place IDs are connected, which needs a server.
- **Contact and quote forms**: no form endpoint is set yet, so the forms ask visitors to email the company directly and never report a message as sent.
- **New Essco logo**: a proposed refresh, still to be approved by Essco.

## Going live on the real domains

Each folder is a complete site. Upload a folder's contents to the web root of its domain. On the live sites, links between the companies go to the real domains. Use the production builds from the source projects for that, not these folders: in these, the cross-site links were rewritten for the demo.
