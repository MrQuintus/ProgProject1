@echo off
echo Compiling Offline Feedback Collector...
cd /d "%~dp0"

REM Compile Java files
javac feedback\*.java

REM Run the server
if %ERRORLEVEL% EQU 0 (
    echo.
    echo Starting Feedback Collector Server...
    echo Open http://localhost:8081 in your browser
    echo.
    java feedback.FeedbackManager
) else (
    echo Compilation failed!
    pause
)
