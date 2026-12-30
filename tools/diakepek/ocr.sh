b=$1; p=$2; R=/home/claude/korter-erettsegi.github.io/public/tortk
[ -s /tmp/ocr/$b-$p.tsv ] && exit
python3 -c "
import cv2,sys
i=cv2.imread('$R/$b/$p.webp');cv2.imwrite('/tmp/ocr/$b-$p.png',cv2.resize(i,None,fx=1.8,fy=1.8,interpolation=cv2.INTER_CUBIC))"
OMP_THREAD_LIMIT=1 tesseract /tmp/ocr/$b-$p.png /tmp/ocr/$b-$p -l hun --tessdata-dir /tmp/tess --psm 3 -c tessedit_create_tsv=1 >/dev/null 2>&1; rm -f /tmp/ocr/$b-$p.png
