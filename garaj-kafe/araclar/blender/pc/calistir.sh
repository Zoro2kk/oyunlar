#!/bin/sh
# kullanım: calistir.sh betik.py [parça adları]
B="/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe"; D=/c/GarajKafe/araclar/blender/pc; s=$1; shift
"$B" --background --factory-startup --python-exit-code 1 --python "C:/GarajKafe/araclar/blender/pc/$s" -- "$@" 2>&1 | grep -v -E "^(Fra|Blender|Read|$)|Sample|FBX export|INFO|Saved|Time:"
