Option Explicit

Dim fso, htmlPath, shell
Set fso = CreateObject("Scripting.FileSystemObject")
htmlPath = fso.BuildPath(fso.GetParentFolderName(WScript.ScriptFullName), "index.html")

If Not fso.FileExists(htmlPath) Then
  MsgBox "index.html not found", 16, "Frostrix"
  WScript.Quit 1
End If

Set shell = CreateObject("WScript.Shell")
' Open the file in the default browser, keeping the console hidden.
shell.Run "cmd /c start """" " & Chr(34) & htmlPath & Chr(34), 0, True
