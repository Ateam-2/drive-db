@echo off
rem 本人用データを Cloudflare に送る（タスクスケジューラで30分ごと）
cd /d "%~dp0"
node export_split.js --private
