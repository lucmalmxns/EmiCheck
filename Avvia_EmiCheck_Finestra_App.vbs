Option Explicit
Dim fso, shell, baseDir, appUrl, edge1, edge2, chrome1, chrome2, browserExe
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
appUrl = "file:///" & Replace(baseDir & "\index.html", "\", "/")
appUrl = Replace(appUrl, " ", "%20")

edge1 = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
edge2 = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
chrome1 = "C:\Program Files\Google\Chrome\Application\chrome.exe"
chrome2 = "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"

browserExe = ""
If fso.FileExists(edge1) Then
    browserExe = edge1
ElseIf fso.FileExists(edge2) Then
    browserExe = edge2
ElseIf fso.FileExists(chrome1) Then
    browserExe = chrome1
ElseIf fso.FileExists(chrome2) Then
    browserExe = chrome2
End If

If browserExe <> "" Then
    shell.Run """" & browserExe & """ --app=""" & appUrl & """ --window-size=1140,860", 1, False
Else
    shell.Run """" & baseDir & "\index.html""", 1, False
End If
