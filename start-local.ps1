$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$bin = Join-Path $env:ProgramFiles 'PostgreSQL\18\bin'
$data = Join-Path $PSScriptRoot 'work\localdb'
$port = 55439
$envFile = 'backend\.env'
if (!(Test-Path $envFile)) {
  if (Test-Path $data) { throw 'Existing cluster detected. Restore backend/.env before starting.' }
  if (!(Test-Path "$bin\initdb.exe")) { throw 'Install PostgreSQL 18 or configure DATABASE_URL in backend/.env.' }
  New-Item -ItemType Directory -Force work | Out-Null
  $password = [guid]::NewGuid().ToString('N')
  $pwfile = New-TemporaryFile
  try {
    Set-Content -LiteralPath $pwfile.FullName -Value $password -Encoding ASCII
    & "$bin\initdb.exe" -D $data -U hackstage -A scram-sha-256 "--pwfile=$($pwfile.FullName)" -E UTF8 --locale=C
    if ($LASTEXITCODE) { throw 'PostgreSQL initialization failed.' }
    (Get-Content backend\.env.example) -replace '^DATABASE_URL=.*$',"DATABASE_URL=postgresql://hackstage:$password@127.0.0.1:$port/postgres" | Set-Content $envFile -Encoding UTF8
  } finally { Remove-Item -LiteralPath $pwfile.FullName }
}
if ((Test-Path "$data\PG_VERSION") -and (Select-String -Quiet -Path $envFile -SimpleMatch '@127.0.0.1:55439/postgres')) {
  & "$bin\pg_ctl.exe" -D $data status
  if ($LASTEXITCODE) {
    & "$bin\pg_ctl.exe" -D $data -l "$PSScriptRoot\work\postgres.log" -o "-h 127.0.0.1 -p $port" start
    if ($LASTEXITCODE) { throw 'PostgreSQL startup failed.' }
  }
}
if (!(Test-Path 'node_modules\.bin\concurrently.cmd')) {
  npm.cmd ci --no-audit --no-fund
  if ($LASTEXITCODE) { throw 'Dependency installation failed.' }
}
npm.cmd run db:migrate
if ($LASTEXITCODE) { throw 'Migration failed.' }
npm.cmd run dev
