@echo off
REM Script rápido para verificar antes de subir a GitHub

echo.
echo ===== VERIFICACION DE GITHUB =====
echo.

echo [*] Verificando archivos que NO deberían existir en Git...
echo.

if exist ".env" (
    echo [X] ADVERTENCIA: .env encontrado (contiene secretos!)
) else (
    echo [OK] .env no presente
)

if exist "session_impresora" (
    echo [X] ADVERTENCIA: session_impresora/ encontrado
) else (
    echo [OK] session_impresora/ no presente
)

if exist ".wwebjs_auth" (
    echo [X] ADVERTENCIA: .wwebjs_auth encontrado
) else (
    echo [OK] .wwebjs_auth no presente
)

if exist ".wwebjs_cache" (
    echo [X] ADVERTENCIA: .wwebjs_cache encontrado
) else (
    echo [OK] .wwebjs_cache no presente
)

echo.
echo [*] Verificando archivos que DEBEN existir...
echo.

if exist ".gitignore" (
    echo [OK] .gitignore presente
) else (
    echo [X] FALTA: .gitignore
)

if exist ".env.example" (
    echo [OK] .env.example presente
) else (
    echo [X] FALTA: .env.example
)

if exist "README.md" (
    echo [OK] README.md presente
) else (
    echo [X] FALTA: README.md
)

if exist "LICENSE" (
    echo [OK] LICENSE presente
) else (
    echo [X] FALTA: LICENSE
)

if exist "package.json" (
    echo [OK] package.json presente
) else (
    echo [X] FALTA: package.json
)

echo.
echo [*] Archivos .js principales:
if exist "index.js" echo [OK] index.js
if exist "whatsapp.js" echo [OK] whatsapp.js

echo.
echo ===== RESUMEN =====
echo.
echo Si todos los checks están OK, el proyecto está listo para GitHub
echo.
pause
