$path = 'C:\Users\Amayai_141034\.gemini\antigravity\brain\51e68d56-debc-47bd-a04b-d9e799b53338\.system_generated\steps\69\content.md'
$content = [System.IO.File]::ReadAllText($path)
$idxAbout = $content.IndexOf('id:"about"')
if ($idxAbout -gt 0) {
    Write-Output $content.Substring($idxAbout + 1800, 1600)
}
