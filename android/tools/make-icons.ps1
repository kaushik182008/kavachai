# Generates legacy launcher PNGs (API < 26) for KavachAI.
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$res = Join-Path $root "app\src\main\res"

$densities = @{ "mdpi" = 48; "hdpi" = 72; "xhdpi" = 96; "xxhdpi" = 144; "xxxhdpi" = 192 }

Add-Type -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;

public static class KavachIcon
{
    public static void Draw(string path, int size)
    {
        float S = size;
        using (var bmp = new Bitmap(size, size, System.Drawing.Imaging.PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(Color.Transparent);

            float r = S * 0.22f;
            using (var bg = new GraphicsPath())
            {
                bg.AddArc(0, 0, r * 2, r * 2, 180, 90);
                bg.AddArc(S - r * 2, 0, r * 2, r * 2, 270, 90);
                bg.AddArc(S - r * 2, S - r * 2, r * 2, r * 2, 0, 90);
                bg.AddArc(0, S - r * 2, r * 2, r * 2, 90, 90);
                bg.CloseFigure();
                using (var b = new SolidBrush(ColorTranslator.FromHtml("#14161A")))
                    g.FillPath(b, bg);
            }

            using (var shield = new GraphicsPath())
            {
                shield.StartFigure();
                shield.AddLine(0.5f * S, 0.13f * S, 0.82f * S, 0.25f * S);
                shield.AddLine(0.82f * S, 0.25f * S, 0.82f * S, 0.52f * S);
                shield.AddBezier(0.82f * S, 0.52f * S, 0.82f * S, 0.70f * S, 0.68f * S, 0.82f * S, 0.5f * S, 0.89f * S);
                shield.AddBezier(0.5f * S, 0.89f * S, 0.32f * S, 0.82f * S, 0.18f * S, 0.70f * S, 0.18f * S, 0.52f * S);
                shield.AddLine(0.18f * S, 0.52f * S, 0.18f * S, 0.25f * S);
                shield.CloseFigure();

                using (var amber = new SolidBrush(ColorTranslator.FromHtml("#F0A800")))
                    g.FillPath(amber, shield);

                using (var pen = new Pen(ColorTranslator.FromHtml("#14161A"), S * 0.085f))
                {
                    pen.StartCap = LineCap.Round;
                    pen.EndCap = LineCap.Round;
                    pen.LineJoin = LineJoin.Round;
                    g.DrawLines(pen, new PointF[] {
                        new PointF(0.355f * S, 0.495f * S),
                        new PointF(0.465f * S, 0.605f * S),
                        new PointF(0.665f * S, 0.375f * S)
                    });
                }
            }

            bmp.Save(path, System.Drawing.Imaging.ImageFormat.Png);
        }
    }
}
"@ -ReferencedAssemblies System.Drawing

foreach ($d in $densities.Keys) {
    $dir = Join-Path $res "mipmap-$d"
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    [KavachIcon]::Draw((Join-Path $dir "ic_launcher.png"), $densities[$d])
    Write-Output ("wrote mipmap-$d/ic_launcher.png (" + $densities[$d] + "px)")
}
