@echo off
cd /d "%~dp0"

if exist "admin-app\target\release\admin-app.exe" (
    admin-app\target\release\admin-app.exe
) else if exist "admin-app.exe" (
    admin-app.exe
) else (
    echo Binary admin-app.exe belum ditemukan. Jalankan: cd admin-app ^&^& cargo build --release
    pause
)