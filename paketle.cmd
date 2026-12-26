@echo off
rem kaynak klasorunu tek dosyaya (kus-bakisi\paket.js) cevirir. Node.js gerekir.
cd /d "%~dp0kus-bakisi"
npx --yes esbuild@0.28.2 kaynak/sayfa.js --bundle --minify --format=iife --target=es2022 --charset=utf8 --alias:three=./kaynak/three/three.module.js --outfile=paket.js
