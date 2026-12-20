' タスクスケジューラから、黒い画面を出さずに bat を動かす（配信画面に映らないように）
' 使い方: wscript.exe "C:\drive-db\tools\run_hidden.vbs" run_private.bat
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = dir
sh.Run "cmd /c """ & dir & "\" & WScript.Arguments(0) & """", 0, True
