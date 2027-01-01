# Frontroom Giants

Display the latest Twitch emote as a giant transparent overlay in OBS or Resolume. This standalone Firebot plugin includes its browser overlay. No Casterlabs, separate web server or build step is required.

[Download Frontroom-giants.js](https://github.com/blazem/firebot-giants/releases/latest/download/Frontroom-giants.js)

## Setup on Windows

1. Download the JavaScript file above. Put it in the scripts folder of your active Firebot profile. In Firebot, open Plugins, add the file and enable it. Tested with Firebot 5.67.0.
2. Configure Frontroom Giants. Copy the OBS browser URL or use Copy OBS URL on save. In OBS, add a Browser source, leave Local file unchecked and paste the URL. Try 1600 x 1200 for the source dimensions.
3. Open the URL with ?test appended to run a local demo. Press Space to replay. Remove ?test for live events. Preview on save sends a sample to active sources, so test off air.
4. Connect Twitch in Firebot. Send a chat message with multiple emotes. The last supported emote replaces the current one and resets the hold timer.

## Controls

Set size, hold time, horizontal and vertical centre percentages, glow, upscaling and cooldown. Defaults are 560 pixels, 60 seconds and a centred position.

Firebot provides parsed Twitch and supported third-party emotes. Unicode emoji use the system font. Save changes to apply them on the next event. Choose Folder writes the overlay to a local directory while keeping a fixed entry file under Documents. Keep that file in place and refresh OBS after a folder change.

## Second PC or Resolume

LAN access is off by default. Enable LAN overlay, select Copy LAN URL on save and save. Use the copied URL on a browser-capable source on the same subnet. Default TCP port 7480 serves /giants and /giants/events. The plugin selects a private IPv4 adapter named Ethernet or Wi-Fi, optionally followed by a number. If the address changes, restart Firebot and copy the link again.

The read-only feed uses HTTP without authentication. Anyone on the same subnet can view it. Use only on a trusted LAN. Do not forward ports or expose the Firebot control API. The LAN feed needs only the selected overlay port. Disable LAN and save to stop listening.

## Verification

Run node test.cjs with Node 24 on Windows to check the plugin with a simulated Firebot API. The test uses a temporary home directory. Node is only needed for testing.

Made by bLazem / Frontroom Recordings NZ.
