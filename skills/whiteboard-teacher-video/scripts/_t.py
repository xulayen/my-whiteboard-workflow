import json, sys
from pathlib import Path
sys.path.insert(0, ".")
from ftlib import ENGINE, run_node_capture
proj = Path(r"D:\vedio\studio\008-whiteboard-tearch\010-货币供应量的统计口径")
tl = json.loads(run_node_capture([str(ENGINE/"tools"/"pages.mjs"), "--json"], cwd=proj))
for p in tl["pages"]:
    cues = p["cues"]
    print(p["id"], "total=%.2f"%p["speechEnd"])
    for i,c in enumerate(cues):
        nxt = cues[i+1]["at"] if i+1<len(cues) else p["speechEnd"]
        print("   c%d at=%.2f dur=%.2f %s"%(i,c["at"],nxt-c["at"],c.get("text","")[:22]))
