@echo off
rem 公開用データを GitHub に送る（タスクスケジューラで3時間ごと）
cd /d "%~dp0"
node export_split.js --public
