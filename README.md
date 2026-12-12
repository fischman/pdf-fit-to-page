# PDF Automatic Fit-to-Page

Chrome extension that opens PDFs with `#view=Fit` appended to the URL, so the built-in viewer starts in fit-to-page zoom.

## Install

1. Open `chrome://extensions`.
2. Enable "Developer mode".
3. Click "Load unpacked" and select this directory.
4. For `file://` PDFs: open the extension's "Details" and enable "Allow access to file URLs".

## Behavior

- `http(s)`: a top-level GET response with `Content-Type: application/pdf` is re-navigated to the same URL with `view=Fit` in the fragment. Responses with `Content-Disposition: attachment` (which normally are downloaded, not displayed) are skipped.
- `file://`: URLs whose path ends in `.pdf` or `.PDF` are re-navigated the same way.
- Fragment handling:
  - none: `#view=Fit` is added.
  - `key=value` parameters without `view=` or `zoom=` (e.g. `#page=5`): `&view=Fit` is appended.
  - already contains `view=` or `zoom=`, or is a bare named destination (e.g. `#chapter1`): unchanged.

## Limitations

- Each `http(s)` PDF is requested twice; the first request is abandoned when its headers arrive.
- PDFs embedded in frames (`<iframe>`, `<embed>`) are not handled.

## Permissions

- `webRequest` and host permissions for `http`, `https` and `file` URLs: read response headers to detect PDFs, and read the tab URL to rewrite it.
- `webNavigation`: detect `file://` PDF navigations.
