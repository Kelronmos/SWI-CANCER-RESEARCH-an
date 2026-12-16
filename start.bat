@echo off
setlocal
title SWI Cancer Research

echo SWI Cancer Research - development launcher
node --version >nul 2>&1 || (echo ERROR: Node.js is required. & pause & exit /b 1)
npm --version >nul 2>&1 || (echo ERROR: npm is required. & pause & exit /b 1)
if not exist node_modules\.bin\tsx.cmd (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 (echo ERROR: dependency installation failed. & pause & exit /b 1)
)
echo Starting the development server...
call npm run dev
