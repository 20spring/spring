Add-Type -AssemblyName System.Drawing
$size = 48
$imageDir = "d:\gongzuo\English\image"

function CreateIcon($filename, $color, $type) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $brush = New-Object System.Drawing.SolidBrush($color)
    $pen = New-Object System.Drawing.Pen($brush, 3)

    if ($type -eq "home") {
        $g.DrawRectangle($pen, 8, 18, 32, 22)
        $points = [System.Drawing.Point[]]@([System.Drawing.Point]::new(24,4), [System.Drawing.Point]::new(4,20), [System.Drawing.Point]::new(44,20))
        $g.DrawPolygon($pen, $points)
    }
    elseif ($type -eq "study") {
        $g.DrawRectangle($pen, 10, 8, 28, 32)
        $g.DrawLine($pen, 16, 8, 16, 40)
        $g.DrawLine($pen, 10, 16, 38, 16)
    }
    elseif ($type -eq "ai") {
        $g.DrawEllipse($pen, 8, 8, 32, 32)
        $font = New-Object System.Drawing.Font('Arial', 16, [System.Drawing.FontStyle]::Bold)
        $g.DrawString('AI', $font, $brush, 12, 15)
    }
    elseif ($type -eq "user") {
        $g.DrawEllipse($pen, 14, 6, 20, 20)
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $path.AddArc(4, 28, 40, 20, 180, 180)
        $g.DrawPath($pen, $path)
    }

    $bmp.Save("$imageDir\$filename", [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    $g.Dispose()
    $brush.Dispose()
    $pen.Dispose()
}

$normalColor = [System.Drawing.Color]::FromArgb(160, 132, 92)
$activeColor = [System.Drawing.Color]::FromArgb(107, 83, 64)

CreateIcon "tab_home.png" $normalColor "home"
CreateIcon "tab_home_active.png" $activeColor "home"
CreateIcon "tab_study.png" $normalColor "study"
CreateIcon "tab_study_active.png" $activeColor "study"
CreateIcon "tab_ai.png" $normalColor "ai"
CreateIcon "tab_ai_active.png" $activeColor "ai"
CreateIcon "tab_user.png" $normalColor "user"
CreateIcon "tab_user_active.png" $activeColor "user"

Write-Host "Icons created successfully!"
