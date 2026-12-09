!macro customHeader
  !define MUI_WELCOMEPAGE_TITLE "Please Enjoy The Silence Before The Chaos"
  !define MUI_WELCOMEPAGE_TEXT "Welcome to the official Windows installer.$\r$\n$\r$\nOnce installed, this app runs quietly in the background and fires sudden, unannounced audio chaos synchronized worldwide.$\r$\n$\r$\nCheck your volume before clicking Next."
  !define MUI_FINISHPAGE_TITLE "Silence Armed & Ready"
  !define MUI_FINISHPAGE_RUN_TEXT "Enter the Silence right now"
!macroend

!macro customUnInstall
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "fr.pinou007.silencebeforechaos"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Silence Before Chaos"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Please Enjoy The Silence Before The Chaos"
!macroend
