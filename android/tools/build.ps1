# KavachAI APK build - no Gradle, just the Android SDK tools.
# Usage:  powershell -ExecutionPolicy Bypass -File tools\build.ps1
param(
    [string]$VersionName = "1.1.0",
    [int]$VersionCode = 3,
    [Parameter(Mandatory = $true)][string]$StorePass,
    [string]$KeyAlias = "kavach"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$app = Join-Path $root "app\src\main"
$build = Join-Path $root "build"
$dist = Join-Path $root "dist"

# --- toolchain -------------------------------------------------------------
$sdk = $env:ANDROID_HOME
if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA "Android\Sdk" }
if (-not (Test-Path $sdk)) { throw "Android SDK not found. Set ANDROID_HOME." }

$bt = Join-Path $sdk "build-tools\35.0.0"
$androidJar = Join-Path $sdk "platforms\android-35\android.jar"

$jdk = $env:JAVA_HOME
if (-not $jdk -or -not (Test-Path (Join-Path $jdk "bin\javac.exe"))) {
    $candidates = @(
        "C:\Program Files\Eclipse Adoptium\jdk-17*\bin\javac.exe",
        "C:\Program Files\Java\jdk-17*\bin\javac.exe",
        (Join-Path $env:LOCALAPPDATA "Programs\Eclipse Adoptium\jdk-17*\bin\javac.exe"),
        "C:\Users\Onlym\AppData\Local\Temp\opencode\jdk17\jdk-17*\bin\javac.exe"
    )
    foreach ($c in $candidates) {
        $hit = Get-ChildItem $c -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($hit) { $jdk = Split-Path (Split-Path $hit.FullName); break }
    }
}
if (-not $jdk) { throw "JDK 17 not found. Set JAVA_HOME." }
$env:JAVA_HOME = $jdk
$env:PATH = (Join-Path $jdk "bin") + ";" + $env:PATH

foreach ($tool in @("aapt2.exe", "zipalign.exe", "apksigner.bat", "d8.bat")) {
    if (-not (Test-Path (Join-Path $bt $tool))) { throw "Missing $tool in $bt" }
}
if (-not (Test-Path $androidJar)) { throw "Missing android.jar at $androidJar" }

Write-Host "JDK:   $jdk"
Write-Host "SDK:   $sdk"

# --- clean -----------------------------------------------------------------
if (Test-Path $build) { Remove-Item -Recurse -Force $build }
New-Item -ItemType Directory -Force -Path $build, $dist | Out-Null

# --- resources -------------------------------------------------------------
Write-Host "`n[1/7] Compiling resources"
& (Join-Path $bt "aapt2.exe") compile --dir (Join-Path $app "res") -o (Join-Path $build "res.zip")
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

Write-Host "[2/7] Linking resources + assets"
& (Join-Path $bt "aapt2.exe") link `
    -o (Join-Path $build "base.apk") `
    -I $androidJar `
    --manifest (Join-Path $app "AndroidManifest.xml") `
    -R (Join-Path $build "res.zip") `
    --java (Join-Path $build "gen") `
    --min-sdk-version 23 `
    --target-sdk-version 35 `
    --version-code $VersionCode `
    --version-name $VersionName `
    --auto-add-overlay
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

# --- java ------------------------------------------------------------------
Write-Host "[3/7] Compiling Java"
$sources = @()
$sources += (Get-ChildItem (Join-Path $app "java") -Recurse -Filter *.java | ForEach-Object { $_.FullName })
$sources += (Get-ChildItem (Join-Path $build "gen") -Recurse -Filter *.java | ForEach-Object { $_.FullName })

& (Join-Path $jdk "bin\javac.exe") `
    -encoding UTF-8 -source 8 -target 8 -nowarn `
    -classpath $androidJar `
    -d (Join-Path $build "classes") `
    $sources
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "[4/7] Dexing"
$classes = Get-ChildItem (Join-Path $build "classes") -Recurse -Filter *.class | ForEach-Object { $_.FullName }
New-Item -ItemType Directory -Force -Path (Join-Path $build "dex") | Out-Null
& (Join-Path $bt "d8.bat") --release --min-api 23 --lib $androidJar --output (Join-Path $build "dex") $classes
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

# --- package ---------------------------------------------------------------
Write-Host "[5/7] Packing classes.dex and web assets"
$apk = Join-Path $build "unsigned.apk"
Copy-Item (Join-Path $build "base.apk") $apk -Force
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($apk, "Update")

$assetRoot = Join-Path $app "assets"
$assetFiles = Get-ChildItem $assetRoot -Recurse -File
foreach ($file in $assetFiles) {
    $relative = $file.FullName.Substring($assetRoot.Length + 1).Replace("\", "/")
    $entryName = "assets/" + $relative
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $zip, $file.FullName, $entryName,
        [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
}

[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
    $zip,
    (Join-Path $build "dex\classes.dex"),
    "classes.dex",
    [System.IO.Compression.CompressionLevel]::Optimal
) | Out-Null
$zip.Dispose()

# --- sign ------------------------------------------------------------------
Write-Host "[6/7] Aligning and signing"
$aligned = Join-Path $build "aligned.apk"
& (Join-Path $bt "zipalign.exe") -f -p 4 $apk $aligned
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

$ksDir = Join-Path $root "keystore"
New-Item -ItemType Directory -Force -Path $ksDir | Out-Null
$ks = Join-Path $ksDir "kavachai.keystore"
if (-not (Test-Path $ks)) {
    Write-Host "      creating signing key (keep this file to publish updates)"
    & (Join-Path $jdk "bin\keytool.exe") -genkeypair -v `
        -keystore $ks -alias $KeyAlias `
        -storepass $StorePass -keypass $StorePass `
        -keyalg RSA -keysize 2048 -validity 10000 `
        -dname "CN=KavachAI, OU=Innovate India, O=KavachAI, L=Chennai, S=Tamil Nadu, C=IN"
    if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

$final = Join-Path $dist "KavachAI-$VersionName.apk"
& (Join-Path $bt "apksigner.bat") sign `
    --ks $ks --ks-key-alias $KeyAlias `
    --ks-pass "pass:$StorePass" --key-pass "pass:$StorePass" `
    --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true `
    --out $final $aligned
if ($LASTEXITCODE -ne 0) { throw "apksigner failed" }

Write-Host "[7/7] Verifying"
& (Join-Path $bt "apksigner.bat") verify --print-certs $final
if ($LASTEXITCODE -ne 0) { throw "signature verification failed" }

$sizeMb = [math]::Round((Get-Item $final).Length / 1MB, 2)
$hash = (Get-FileHash $final -Algorithm SHA256).Hash
Write-Host "`nBuilt:  $final"
Write-Host "Size :  $sizeMb MB"
Write-Host "SHA256: $hash"

