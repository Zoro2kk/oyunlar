; Tek tıkla kurulum: çift tıklanınca soru sormadan kurar, masaüstüne kısayol koyar ve oyunu açar. Yönetici izni istemez.
; Önce AgentScripts/Derle.cs ile oyunu derle, sonra: ISCC.exe araclar\kurulum\garaj-kafe.iss
#define Ad "Garaj Kafe"
#define Surum "0.1.0"
#define Oyun "..\..\Build\GarajKafe"

[Setup]
AppId={{6E0B7C52-3E0F-4B7A-9C41-5D2A7F1C8E36}
AppName={#Ad}
AppVersion={#Surum}
AppVerName={#Ad} {#Surum}
AppPublisher=SamurayJax
VersionInfoVersion={#Surum}
DefaultDirName={localappdata}\Programs\{#Ad}
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
DisableWelcomePage=yes
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=yes
DisableFinishedPage=yes
CloseApplications=force
RestartApplications=no
WizardStyle=modern
SetupIconFile=garaj-kafe.ico
UninstallDisplayIcon={app}\Garaj Kafe.exe
UninstallDisplayName={#Ad}
OutputDir=..\..\Build
OutputBaseFilename=Garaj-Kafe-{#Surum}-Kurulum
Compression=lzma2/ultra64
SolidCompression=yes

[Languages]
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"

[InstallDelete]
; Güncellemede eski sürümün dosyaları kalmasın. Kayıtlar burada değil, silinmez.
Type: filesandordirs; Name: "{app}\Garaj Kafe_Data"

[Files]
Source: "{#Oyun}\*"; DestDir: "{app}"; Excludes: "*BackUpThisFolder*"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{userdesktop}\{#Ad}"; Filename: "{app}\Garaj Kafe.exe"
Name: "{userprograms}\{#Ad}"; Filename: "{app}\Garaj Kafe.exe"

[Run]
Filename: "{app}\Garaj Kafe.exe"; Flags: nowait skipifsilent

[Code]
// Bütün sayfalar kapalıyken Inno yine de tek bir "Kur" sayfası gösterir; onu kendimiz geçeriz.
procedure CurPageChanged(CurPageID: Integer);
begin
  if (CurPageID = wpReady) and not WizardSilent then
    PostMessage(WizardForm.NextButton.Handle, $00F5, 0, 0);
end;
