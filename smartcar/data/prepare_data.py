"""python prepare_data.py FLAT_CMPL.txt  ->  complaints.txt (copy it to C:\\car_data)"""
import sys
from collections import deque
rows = deque(maxlen=20000)
with open(sys.argv[1], encoding="latin-1") as src:
    for line in src:
        f = line.rstrip("\n").split("\t")
        if len(f) < 46 or f[45] != "V" or f[7] < "20190101" or f[3] not in {"TOYOTA","HONDA","MITSUBISHI","NISSAN","HYUNDAI"}:
            continue
        pick = [(0,20),(3,50),(4,50),(5,4),(14,17),(7,8),(11,100),(6,1),(8,1),(19,190)]
        rows.append("|".join(f[i].replace("|"," ").replace("\r"," ").strip()[:n] for i,n in pick))
with open("complaints.txt","w",encoding="utf-8",newline="\n") as out:
    out.writelines(r+"\n" for r in rows)
print(len(rows),"rows written")
