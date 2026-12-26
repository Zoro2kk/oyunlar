#!/bin/bash
# calistir.sh "1 2 3"  : uretir, sonra FBX'i geri alip denetler ve onizleme alir. BOYUT=512 hizli deneme.
B="/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe"; D=C:/GarajKafe/araclar/blender/insan
export PYTHONDONTWRITEBYTECODE=1
"$B" --background --python-exit-code 1 --python $D/uret.py -- $1 2>&1 | grep -v "^BHELP\|^Info\|^$\|^Blender\|FBX export\|export fin" | tail -${2:-60}; [ ${PIPESTATUS[0]} -eq 0 ] || exit 1
"$B" --background --python-exit-code 1 --python $D/kontrol.py -- $1 $3 2>&1 | grep "KONTROL\|^  \|Error\|Trace"
