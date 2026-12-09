!macro customUnInstall
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "fr.pinou007.silencebeforechaos"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Silence Before Chaos"
!macroend
