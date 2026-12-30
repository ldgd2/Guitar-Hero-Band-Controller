@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

:: Configuracion de entorno y codificacion UTF-8
chcp 65001 >nul
set "PYTHONIOENCODING=utf-8"
set "PYTHONUTF8=1"
set "PLATFORMIO_CORE_DIR=%~dp0.pio_core"

echo ===================================================
echo Guitar Hero Live - Control Suite
echo ===================================================

:: 1. Deteccion del interprete de Python
set "PYTHON_EXE="

python --version >nul 2>&1
if !errorlevel! equ 0 (
    set "PYTHON_EXE=python"
) else (
    py -3 --version >nul 2>&1
    if !errorlevel! equ 0 (
        set "PYTHON_EXE=py -3"
    )
)

if "%PYTHON_EXE%"=="" (
    echo [ERROR] No se detecto una instalacion de Python 3 en el sistema.
    echo Accion requerida: Instale Python 3.10 o superior desde https://www.python.org/
    echo Asegurese de marcar la casilla Add Python to PATH durante la instalacion.
    echo.
    pause
    exit /b 1
)

:: 2. Verificacion y creacion del entorno virtual
if not exist ".venv\Scripts\python.exe" (
    echo [INFO] Creando entorno virtual en .venv...
    %PYTHON_EXE% -m venv .venv
    if !errorlevel! neq 0 (
        echo [ERROR] No se pudo crear el entorno virtual .venv.
        pause
        exit /b 1
    )
    set "NEED_PIP_INSTALL=1"
) else (
    set "NEED_PIP_INSTALL=0"
)

set "VENV_PYTHON=%~dp0.venv\Scripts\python.exe"
set "VENV_PIP=%~dp0.venv\Scripts\pip.exe"

:: 3. Verificacion de dependencias de Python
if "%~1"=="--install" set "NEED_PIP_INSTALL=1"
if "%~1"=="--update" set "NEED_PIP_INSTALL=1"

if "!NEED_PIP_INSTALL!"=="0" (
    "%VENV_PYTHON%" -c "import PySide6, webview, serial, platformio, rich, clr" >nul 2>&1
    if !errorlevel! neq 0 (
        set "NEED_PIP_INSTALL=1"
    )
)

if "!NEED_PIP_INSTALL!"=="1" (
    echo [INFO] Verificando e instalando dependencias de Python: requirements.txt...
    "%VENV_PIP%" install --upgrade pip
    "%VENV_PIP%" install -r requirements.txt
    if !errorlevel! neq 0 (
        echo [ERROR] Fallo la instalacion de paquetes de Python.
        pause
        exit /b 1
    )
    echo [INFO] Dependencias de Python verificadas correctamente.
)

:: 4. Verificacion y compilacion de la interfaz grafica
set "FRONTEND_DIST=%~dp0gui\frontend\dist\index.html"
set "NEED_FRONTEND_BUILD=0"

if not exist "%FRONTEND_DIST%" (
    set "NEED_FRONTEND_BUILD=1"
)
if "%~1"=="--install" set "NEED_FRONTEND_BUILD=1"
if "%~1"=="--rebuild" set "NEED_FRONTEND_BUILD=1"

if "!NEED_FRONTEND_BUILD!"=="1" (
    echo [INFO] Preparando interfaz de usuario frontend...
    where npm >nul 2>&1
    if !errorlevel! equ 0 (
        if not exist "gui\frontend\node_modules" (
            echo [INFO] Instalando dependencias de interfaz con npm...
            call npm install --prefix gui\frontend
            if !errorlevel! neq 0 (
                echo [ERROR] Fallo la instalacion de dependencias de Node.js en gui/frontend.
                pause
                exit /b 1
            )
        )
        echo [INFO] Compilando interfaz grafica con Vite...
        call npm run build --prefix gui\frontend
        if !errorlevel! neq 0 (
            echo [ERROR] Fallo la compilacion del frontend con Vite.
            pause
            exit /b 1
        )
        echo [INFO] Interfaz compilada exitosamente.
    ) else (
        if not exist "%FRONTEND_DIST%" (
            echo [ERROR] Los archivos compilados de la interfaz no existen y Node.js/npm no esta instalado.
            echo Accion requerida: Instale Node.js desde https://nodejs.org/ para compilar la interfaz.
            echo.
            pause
            exit /b 1
        )
    )
)

:: 5. Opcion de pre-instalacion de toolchain de compiladores C++ si se solicita
if "%~1"=="--install" (
    echo [INFO] Instalando toolchain y dependencias de PlatformIO...
    "%VENV_PYTHON%" -W ignore::RuntimeWarning -m suite_core.compiler.toolchain
)
if "%~1"=="--toolchain" (
    echo [INFO] Instalando toolchain y dependencias de PlatformIO...
    "%VENV_PYTHON%" -W ignore::RuntimeWarning -m suite_core.compiler.toolchain
    exit /b 0
)
if "%~1"=="--verify-toolchain" (
    echo [INFO] Verificando toolchain y dependencias de PlatformIO...
    "%VENV_PYTHON%" -W ignore::RuntimeWarning -m suite_core.compiler.toolchain --verify
    exit /b 0
)
if "%~1"=="--dry-run" (
    echo [INFO] Modo dry-run completado. Todos los requisitos y dependencias estan listos.
    exit /b 0
)

:: 6. Lanzamiento de la aplicacion
echo [INFO] Iniciando aplicacion...
"%VENV_PYTHON%" -m gui.main
set "APP_EXIT_CODE=%errorlevel%"

if !APP_EXIT_CODE! neq 0 (
    echo [ERROR] La aplicacion finalizo con codigo de error !APP_EXIT_CODE!.
    pause
)
