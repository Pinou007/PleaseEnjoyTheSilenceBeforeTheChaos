!macro customInstall
  ; Create an additional Start Menu shortcut for silent Background Startup mode
  CreateShortCut "$SMPROGRAMS\Please enjoy the silence before the chaos\Silence Before Chaos (Background).lnk" "$INSTDIR\Silence Before Chaos.exe" "--background" "$INSTDIR\Silence Before Chaos.exe" 0
!macroend

!macro customUnInstall
  ; Remove Start Menu background shortcut and any auto-start registry entry on uninstall
  Delete "$SMPROGRAMS\Please enjoy the silence before the chaos\Silence Before Chaos (Background).lnk"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "fr.pinou007.silencebeforechaos"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Silence Before Chaos"
!macroend
