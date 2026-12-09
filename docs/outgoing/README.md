# Outgoing documents

The documents we send out, as listed in `docs/DOCUMENT-SET.md`. Each has a canonical markdown text here and, where it is a designed sheet, a route in `apps/web` that renders it in Kit 06 and a PDF exported from that route.

| Code | Document | Text | Route | PDF | Sharing |
|---|---|---|---|---|---|
| PA-A1 | One-pager | `PA-A1-one-pager.md` | `/one-pager` (noindex) | `PA-A1-one-pager-v0.1.pdf` | open |

## Changing a document

1. Change the markdown first. It is the source; the route copies it word for word.
2. Change the route to match, and bump the version in both (`PA-A1 · v0.2 · 2027-01`), with a changelog line.
3. Re-export the PDF under the new version's file name. Keep the old PDF only if it was sent to someone; the questions log (G2) records who has which version.

## Exporting a PDF

Build and start the app, then print the route with the pre-installed Playwright:

```bash
pnpm --filter @perspective/web build && pnpm --filter @perspective/web start -p 3123
```

```bash
node -e "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:3123/one-pager',{waitUntil:'networkidle'});await p.emulateMedia({media:'print'});await p.pdf({path:'docs/outgoing/PA-A1-one-pager-v0.1.pdf',format:'A4',printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});await b.close()})()"
```

Check that the result is one page.
