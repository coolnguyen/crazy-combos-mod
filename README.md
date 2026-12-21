# Crazy Combos

Crazy Combos is a canvas-based browser game. This repository includes the game source, local assets, automated tests, and a Windows launcher for the downloadable release.

## Download and play

1. Open the latest release on the [GitHub Releases page](https://github.com/coolnguyen/crazy-combos/releases).
2. Download `Crazy-Combos-v1.0.0-windows.zip` and extract it.
3. Double-click `Play-Crazy-Combos.bat`.

The launcher serves the extracted folder from `127.0.0.1` and opens the game in your default browser. It uses Windows PowerShell, so Node.js, Python, a hosting service, and a web deployment are not required. Keep the launcher window open while playing. Close it to stop the local server.

## Development

The game entry point is `index.html`. To run the automated checks, install Node.js 20 or newer and run:

```text
npm test
```

To run from a source checkout, double-click `Play-Crazy-Combos.bat`. A local HTTP server is used because browsers restrict ES module loading from `file://` URLs.

## Scope

The downloadable release is self-contained for the local game client and its included assets. Online services and multiplayer endpoints remain dependent on the configuration and availability of those services.

