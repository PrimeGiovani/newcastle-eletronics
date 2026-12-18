@echo off
rem Newcastle Electronics - Product Image Studio
cd /d "%~dp0"
where python >nul 2>nul || (echo Python is not installed. Get it from https://www.python.org/downloads/ ^(tick "Add to PATH"^) & pause & exit /b 1)
if not exist models\EDSR_x4.pb (
  echo First run: installing tools and downloading the free models...
  python -m pip install -r requirements.txt || (pause & exit /b 1)
  python studio.py setup || (pause & exit /b 1)
)
python studio.py check-logo
python studio.py run %*
echo.
python studio.py status
start "" "output"
pause
