$ErrorActionPreference = 'Stop'

$root = [System.IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Definition))
$listener = [System.Net.HttpListener]::new()
$port = $null

foreach ($candidate in 38471..38500) {
    try {
        $listener.Prefixes.Clear()
        $listener.Prefixes.Add("http://127.0.0.1:$candidate/")
        $listener.Start()
        $port = $candidate
        break
    } catch {
        if ($listener.IsListening) { $listener.Stop() }
    }
}

if ($null -eq $port) {
    throw 'No free local port was found in the range 38471-38500.'
}

$mimeTypes = @{
    '.html' = 'text/html; charset=utf-8'
    '.htm'  = 'text/html; charset=utf-8'
    '.js'   = 'text/javascript; charset=utf-8'
    '.mjs'  = 'text/javascript; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.webp' = 'image/webp'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.gif'  = 'image/gif'
    '.svg'  = 'image/svg+xml'
    '.ico'  = 'image/x-icon'
    '.mp3'  = 'audio/mpeg'
    '.wav'  = 'audio/wav'
    '.ogg'  = 'audio/ogg'
    '.woff' = 'font/woff'
    '.woff2'= 'font/woff2'
    '.wasm' = 'application/wasm'
}

$baseUri = "http://127.0.0.1:$port/"
Write-Host 'Crazy Combos is running locally.' -ForegroundColor Cyan
Write-Host "Open $baseUri in your browser. Close this window to stop the game." -ForegroundColor Gray
Start-Process $baseUri

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        try {
            $requestPath = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath)
            if ([string]::IsNullOrWhiteSpace($requestPath) -or $requestPath -eq '/') {
                $requestPath = '/index.html'
            }

            $relativePath = $requestPath.TrimStart('/').Replace('/', '\')
            $candidatePath = [System.IO.Path]::GetFullPath((Join-Path $root $relativePath))
            $rootPrefix = $root.TrimEnd('\') + '\'
            if (-not $candidatePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
                $context.Response.StatusCode = 403
                $context.Response.Close()
                continue
            }

            if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
                $context.Response.StatusCode = 404
                $context.Response.Close()
                continue
            }

            $bytes = [System.IO.File]::ReadAllBytes($candidatePath)
            $extension = [System.IO.Path]::GetExtension($candidatePath).ToLowerInvariant()
            if ($mimeTypes.ContainsKey($extension)) {
                $context.Response.ContentType = $mimeTypes[$extension]
            } else {
                $context.Response.ContentType = 'application/octet-stream'
            }
            $context.Response.ContentLength64 = $bytes.Length
            $context.Response.Headers['Cache-Control'] = 'no-store'
            if ($context.Request.HttpMethod -ne 'HEAD') {
                $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            $context.Response.Close()
        } catch {
            try {
                $context.Response.StatusCode = 500
                $context.Response.Close()
            } catch {}
        }
    }
} finally {
    if ($listener.IsListening) { $listener.Stop() }
    $listener.Close()
}

