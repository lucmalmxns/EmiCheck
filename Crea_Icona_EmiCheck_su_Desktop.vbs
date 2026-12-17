Option Explicit
Dim fso, shell, baseDir, desktopDir, lnkPath, sc
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
desktopDir = shell.SpecialFolders("Desktop")
lnkPath = desktopDir & "\EmiCheck v2.5.lnk"

Set sc = shell.CreateShortcut(lnkPath)
sc.TargetPath = "wscript.exe"
sc.Arguments = """" & baseDir & "\Avvia_EmiCheck_Finestra_App.vbs"""
sc.WorkingDirectory = baseDir
sc.IconLocation = baseDir & "\EmiCheck.ico, 0"
sc.Description = "EmiCheck v2.5 — Calcolatore Emissioni in Atmosfera (Offline)"
sc.Save

MsgBox "Icona 'EmiCheck v2.5' creata con successo sul Desktop!" & vbCrLf & vbCrLf & _
       "Fai doppio clic sull'icona sul Desktop per aprire EmiCheck v2.5 come programma in finestra dedicata.", _
       vbInformation, "EmiCheck v2.5 — Installazione Desktop Completata"
