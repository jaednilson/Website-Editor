; Instalador do Edweb (Inno Setup 6). Não compile direto: use "npm run instalador",
; que prepara a pasta (só o sistema, da versão marcada no Git + build pronto) e passa:
;   /DAppVersion=1.2.0  /DSourceDir=...\installer\staging  /DOutDir=...\installer\dist  /DRepoUrl=https://github.com/...
; Nunca entram no .exe: dados de empresa, tokens, senhas (são digitados depois em /setup).

#ifndef AppVersion
  #error Use npm run instalador
#endif

[Setup]
AppId={{6F2C1E0B-7A4D-4C1B-9E52-ED3B0C0E1A11}
AppName=Edweb
AppVersion={#AppVersion}
AppVerName=Edweb {#AppVersion}
AppPublisher=Caseart
DefaultDirName={userdocs}\Edweb\novo-projeto
AppendDefaultDirName=no
UsePreviousAppDir=no
DirExistsWarning=no
DisableProgramGroupPage=yes
DisableReadyPage=no
PrivilegesRequired=lowest
Uninstallable=no
CreateUninstallRegKey=no
OutputDir={#OutDir}
OutputBaseFilename=Edweb-Setup-{#AppVersion}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Languages]
Name: "pt"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Messages]
pt.WelcomeLabel1=Instalar o Edweb {#AppVersion}
pt.WelcomeLabel2=Este assistente cria um projeto novo do Edweb (editor de sites) numa pasta à sua escolha.%n%nDepois da instalação, o Edweb abre a Configuração do projeto: domínio, e-mails e cPanel.%n%nÉ preciso ter PHP, Node.js e Git instalados neste computador.
pt.SelectDirLabel3=Escolha a pasta do novo projeto (ex.: I:\Social Media\Cliente\Web\cliente.com.br).
pt.SelectDirBrowseLabel=A pasta pode ser nova ou vazia. Para atualizar um projeto que já existe, não use o instalador: abra o projeto e aceite a atualização.

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{userdesktop}\Edweb - {code:ProjectName}"; Filename: "{app}\Edweb.cmd"; WorkingDir: "{app}"; Comment: "Abrir o Edweb deste projeto"

[Run]
Filename: "{app}\Edweb.cmd"; Description: "Abrir o Edweb agora"; Flags: postinstall nowait shellexec skipifsilent

[Code]
function HasCommand(const Name: String): Boolean;
var
  Code: Integer;
begin
  Result := Exec(ExpandConstant('{cmd}'), '/c where ' + Name + ' >nul 2>nul', '', SW_HIDE, ewWaitUntilTerminated, Code) and (Code = 0);
end;

function InitializeSetup(): Boolean;
var
  Missing: String;
begin
  Missing := '';
  if not FileExists('C:\php\php.exe') and not HasCommand('php') then
    Missing := Missing + #13#10 + '- PHP 8.3 (em C:\php ou no PATH): https://windows.php.net/download/';
  if not HasCommand('node') then
    Missing := Missing + #13#10 + '- Node.js 20 ou mais novo: https://nodejs.org/';
  if not HasCommand('git') then
    Missing := Missing + #13#10 + '- Git: https://git-scm.com/download/win';
  Result := Missing = '';
  if not Result then
    MsgBox('Para instalar o Edweb, falta instalar neste computador:' + Missing, mbError, MB_OK);
end;

const
  ExistingMsg = 'Esta pasta já tem um projeto do Edweb. Para atualizar, abra o projeto (atalho do Edweb) e aceite a atualização. Escolha outra pasta para um projeto novo.';

function IsExistingProject(): Boolean;
begin
  Result := FileExists(AddBackslash(WizardDirValue) + 'app\Core\App.php');
end;

// Assistente: avisa já na escolha da pasta (volta para escolher outra)
function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if (CurPageID = wpSelectDir) and not WizardSilent and IsExistingProject() then
  begin
    MsgBox(ExistingMsg, mbError, MB_OK);
    Result := False;
  end;
end;

// Garantia (também no modo silencioso): nunca instala por cima de um projeto existente
function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  Result := '';
  if IsExistingProject() then
    Result := ExistingMsg;
end;

function ProjectName(Param: String): String;
begin
  Result := ExtractFileName(RemoveBackslashUnlessRoot(WizardDirValue));
end;

procedure RunStep(const Status, Params: String; var Ok: Boolean; Show: Integer);
var
  Code: Integer;
begin
  WizardForm.StatusLabel.Caption := Status;
  Ok := Exec(ExpandConstant('{cmd}'), '/c ' + Params, ExpandConstant('{app}'), Show, ewWaitUntilTerminated, Code) and (Code = 0);
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  Ok: Boolean;
begin
  if CurStep <> ssPostInstall then Exit;
  // Liga a pasta ao GitHub do Edweb na versão instalada: o "npm run dev" passa a oferecer as atualizações.
  RunStep('Ligando ao GitHub do Edweb (atualizações)...',
    'git init -q -b main && git remote add origin {#RepoUrl} && git fetch -q --no-tags origin "+refs/tags/v{#AppVersion}:refs/tags/v{#AppVersion}" "+refs/heads/main:refs/remotes/origin/main" && git reset -q v{#AppVersion} && git branch -q -u origin/main',
    Ok, SW_HIDE);
  if not Ok then
    MsgBox('Não foi possível ligar este projeto ao GitHub do Edweb (sem internet ou sem acesso ao repositório).' + #13#10 +
      'O Edweb funciona normalmente, mas sem o aviso de atualizações. Para ligar depois, peça ajuda ao suporte.', mbInformation, MB_OK);
  // Dependências do editor (Vite/React). Janela visível: pode levar alguns minutos.
  RunStep('Instalando dependências (npm install)... pode levar alguns minutos.', 'npm install --no-audit --no-fund', Ok, SW_SHOWMINIMIZED);
  if not Ok then
    MsgBox('O "npm install" não terminou. Abra um terminal na pasta do projeto e rode: npm install', mbError, MB_OK);
end;
