; Tek tıkla kurulum: çift tıklanınca soru sormadan kurar, masaüstüne kısayol koyar ve menüyü tarayıcıda açar. Yönetici izni istemez.
; Derleme: önce paketle.cmd, sonra ISCC.exe kurulum\menu-denemesi.iss
#define Ad "Kerkenez Menü Denemesi"
#define Surum "0.1.0"

[Setup]
AppId={{B1C5D2B4-7D0E-4C57-9A36-0F6E3B2A91D7}
AppName={#Ad}
AppVersion={#Surum}
AppVerName={#Ad} {#Surum}
AppPublisher=SamurayJax
VersionInfoVersion={#Surum}
DefaultDirName={localappdata}\Programs\{#Ad}
PrivilegesRequired=lowest
MinVersion=10.0
DisableWelcomePage=yes
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=yes
DisableFinishedPage=yes
WizardStyle=modern
SetupIconFile=menu.ico
UninstallDisplayIcon={app}\menu.ico
UninstallDisplayName={#Ad}
OutputDir=..\cikti
OutputBaseFilename=Kerkenez-Menu-Denemesi-{#Surum}-Kurulum
Compression=lzma2/ultra64
SolidCompression=yes

[Languages]
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"

[InstallDelete]
; Güncellemede eski sürümün dosyaları kalmasın.
Type: filesandordirs; Name: "{app}\kus-bakisi"

[Files]
Source: "..\kus-bakisi\*"; DestDir: "{app}\kus-bakisi"; Excludes: "\kaynak\*"; Flags: ignoreversion recursesubdirs
Source: "..\kus-bakisi\kaynak\three\LICENSE"; DestDir: "{app}\kus-bakisi"; DestName: "three.js-LICENSE.txt"; Flags: ignoreversion
Source: "menu.ico"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{userdesktop}\{#Ad}"; Filename: "{app}\kus-bakisi\index.html"; IconFilename: "{app}\menu.ico"
Name: "{userprograms}\{#Ad}"; Filename: "{app}\kus-bakisi\index.html"; IconFilename: "{app}\menu.ico"

[Run]
Filename: "{app}\kus-bakisi\index.html"; Flags: shellexec nowait skipifsilent

[Code]
// Bütün sayfalar kapalıyken Inno yine de tek bir "Kur" sayfası gösterir; onu kendimiz geçeriz.
procedure CurPageChanged(CurPageID: Integer);
begin
  if (CurPageID = wpReady) and not WizardSilent then
    PostMessage(WizardForm.NextButton.Handle, $00F5, 0, 0);
end;
