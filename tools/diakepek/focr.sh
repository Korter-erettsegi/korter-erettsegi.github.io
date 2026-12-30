n=$(basename $1 .webp); [ -s /tmp/ocr/f$n.tsv ] && exit
python3 -c "
import cv2
i=cv2.imread('/home/claude/korter-erettsegi.github.io/public/$1');cv2.imwrite('/tmp/ocr/f$n.png',cv2.resize(i,None,fx=1.8,fy=1.8,interpolation=cv2.INTER_CUBIC))"
OMP_THREAD_LIMIT=1 tesseract /tmp/ocr/f$n.png /tmp/ocr/f$n -l hun --tessdata-dir /tmp/tess --psm 11 -c tessedit_create_tsv=1 >/dev/null 2>&1; rm -f /tmp/ocr/f$n.png
