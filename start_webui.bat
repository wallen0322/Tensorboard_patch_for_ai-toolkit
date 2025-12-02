@echo off
chcp 65001 >nul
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
start "" http://localhost:3000
call npm run dev


