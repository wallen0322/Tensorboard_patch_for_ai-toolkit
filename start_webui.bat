@echo off
chcp 65001 >nul
set  ROOT_DIR=%~dp0
call :detect_portable_tensorboard %ROOT_DIR%

rem Disable torch.compile / inductor on Windows to avoid duplicate template errors
set TORCH_COMPILE_DISABLE=1
set TORCHINDUCTOR_DISABLE=1
set TORCHDYNAMO_DISABLE=1
echo Starting AI Toolkit Web UI...
cd /d  %~dp0ui
if not exist node_modules (
    call npm install
)
rem Open browser to UI
start  http://localhost:3000
call npm run dev
goto :eof

:detect_portable_tensorboard
set SEARCH_ROOT=%~1
set PORTABLE_PYTHON_DIR=
for %%D in (python Python py portable-python python310 python311 python312) do (
 if not defined PORTABLE_PYTHON_DIR (
 call :check_candidate %SEARCH_ROOT%%%D
 )
)
if defined PORTABLE_PYTHON_DIR (
 echo 妫€娴嬪埌渚挎惡 Python 璺緞锛?PORTABLE_PYTHON_DIR%
 if exist %PORTABLE_PYTHON_DIR%\tensorboard.exe (
 set TENSORBOARD_PATH=%PORTABLE_PYTHON_DIR%\tensorboard.exe
 )
) else (
 echo 鏈娴嬪埌渚挎惡 Python锛岄粯璁ゅ皾璇?venv\Scripts\tensorboard.exe
)
goto :eof

:check_candidate
set CANDIDATE=%~1
if exist %CANDIDATE%\Scripts\tensorboard.exe (
 set PORTABLE_PYTHON_DIR=%CANDIDATE%\Scripts
) else if exist %CANDIDATE%\tensorboard.exe (
 set PORTABLE_PYTHON_DIR=%CANDIDATE%
)
goto :eof
