#!/bin/bash
# ./calistir.sh betik.py [arguman...]   (Blender arka planda)
D="$(cd "$(dirname "$0")" && pwd -W)"; B="/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe"
S=$1; shift
"$B" --background --factory-startup --python-exit-code 1 --python "$D/$S" -- "$@" 2>&1 | grep -vE "^Fra:|Sample [0-9]|^\s*$|^Blender [0-9]|Read prefs|Saved:|^Time"
