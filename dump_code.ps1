# dump_code.ps1

$OutputFile = "project_code_dump_web.txt"

Write-Host "Gathering project files..." -ForegroundColor Cyan

# Remove the output file if it already exists so we don't append to old data
if (Test-Path $OutputFile) {
    Remove-Item $OutputFile
}

# Get all HTML, CSS, and JS files recursively (ignoring folders)
$Files = Get-ChildItem -Path . -Recurse | Where-Object {
    $_.Extension -match "\.(html|css|js)$" -and $_.Name -ne $OutputFile
}

foreach ($File in $Files) {
    # Get the relative path (e.g., "core\api.js" instead of "C:\full\path\core\api.js")
    $RelativePath = Resolve-Path -Path $File.FullName -Relative
    
    # Create a clean header for each file
    $Header = "`n" + ("=" * 60) + "`n"
    $Header += "FILE: $RelativePath`n"
    $Header += ("=" * 60) + "`n"
    
    # Write the header and the file's content to the output file using UTF-8 encoding
    Add-Content -Path $OutputFile -Value $Header -Encoding UTF8
    $Content = Get-Content -Path $File.FullName -Raw
    Add-Content -Path $OutputFile -Value $Content -Encoding UTF8
}

Write-Host "✅ Success! All code has been copied into '$OutputFile'" -ForegroundColor Green
Write-Host "You can now open $OutputFile, copy everything, and paste it to the AI." -ForegroundColor Yellow