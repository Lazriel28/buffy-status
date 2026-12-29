# buffy-status
Live status of what Buffy is working on, for Andrew's iPhone widget.

The widget reads the live status from the Lenovo over Tailscale:
`https://ki-21873eh2lenox270.tail440a63.ts.net:4796/status.json` (fresh every 2 seconds).
If the Lenovo cannot be reached it falls back to `status.json` in this repo.
