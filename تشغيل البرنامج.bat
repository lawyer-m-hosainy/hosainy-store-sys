@echo off
chcp 65001 >nul
title برنامج حسابات المكتبة
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo ================================================
    echo   لازم تثبت Node.js الأول عشان البرنامج يشتغل
    echo ================================================
    echo.
    echo 1. روح لموقع https://nodejs.org
    echo 2. حمّل النسخة اللي مكتوب عليها LTS وثبتها ^(زي أي برنامج عادي^)
    echo 3. بعد التثبيت، افتح الملف ده تاني
    echo.
    pause
    exit /b
)

if not exist "node_modules" (
    echo.
    echo جاري تجهيز البرنامج لأول مرة، ممكن ياخد دقيقة أو اتنين حسب سرعة النت...
    echo من فضلك متقفلش النافذة دي.
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo حصلت مشكلة في التجهيز. جرب تاكد من اتصالك بالإنترنت وشغل الملف تاني.
        pause
        exit /b
    )
    echo.
    echo تم التجهيز بنجاح!
    echo.
)

echo جاري فتح البرنامج...
call npm start

if %errorlevel% neq 0 (
    echo.
    echo حصلت مشكلة عند فتح البرنامج. سيب النافذة دي مفتوحة وابعت صورة منها.
    pause
)
