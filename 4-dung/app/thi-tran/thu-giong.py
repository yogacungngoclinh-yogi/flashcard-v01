# Thu giọng cho Thị Trấn Hello (bản đồ đi dạo) từ thi-tran/loi.js bằng edge-tts. Chỉ thu câu chưa có file.
# Chạy: python thi-tran/thu-giong.py        (--lai: thu lại hết)
# Ra: thi-tran/am-thanh/<ai>-<mã>.mp3 + danh-sach.js (bảng "ai|câu" → file) cho game tra.
# Giọng Việt (Kiki) hay bị Microsoft chặn khi thu dồn → thu từng câu, nghỉ giữa các câu, thử lại khi lỗi.
import asyncio, hashlib, json, sys, time
from pathlib import Path
import edge_tts

GOC = Path(__file__).resolve().parent
RA = GOC / "am-thanh"
js = (GOC / "loi.js").read_text(encoding="utf-8")
LOI = json.loads(js.split("window.TT_LOI =", 1)[1].strip().rstrip(";"))
GIONG = LOI["giong"]

cau = {}  # khoá "ai|text" → (ai, text)
def them(ai, text):
    if text: cau[f"{ai}|{text}"] = (ai, text)

for o in LOI["loi"].values():
    for k in ("en", "en10"):
        t = o.get(k)
        if not t: continue
        if "{ten}" in t:
            for ten in LOI["ten"]: them(o["ai"], t.replace("{ten}", ten))
        else: them(o["ai"], t)
for ten in LOI["ten"]: them("be", f"My name is {ten}."); them("be", f"Hello! I'm {ten}!")
for t in LOI["tuMoi"].values(): them("tu", t["en"])

def ten_file(ai, text):
    return f"{ai}-{hashlib.md5(f'{ai}|{text}'.encode('utf-8')).hexdigest()[:10]}.mp3"

async def thu(ai, text, f):
    voice, rate, pitch = GIONG[ai]
    tmp = f.with_suffix(".tmp")
    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(tmp))
    if tmp.stat().st_size < 1000: tmp.unlink(); raise RuntimeError("file rỗng")
    tmp.replace(f)

async def main():
    RA.mkdir(exist_ok=True)
    can = [(k, ai, t) for k, (ai, t) in cau.items() if "--lai" in sys.argv or not (RA / ten_file(ai, t)).exists()]
    can.sort(key=lambda x: x[1] == "kiki")   # giọng Anh trước, giọng Việt sau (chậm)
    print(f"{len(cau)} câu, cần thu {len(can)}")
    loi = []
    for i, (k, ai, t) in enumerate(can, 1):
        f = RA / ten_file(ai, t)
        for lan in range(5):
            try:
                await thu(ai, t, f); print(f"[{i}/{len(can)}] ok {f.name}  {t[:50]}"); break
            except Exception as e:
                cho = 4 if ai != "kiki" else 15 * (lan + 1)
                print(f"  lỗi ({e}); chờ {cho}s rồi thử lại"); time.sleep(cho)
        else:
            loi.append(k)
        if ai == "kiki": time.sleep(2.5)
    bang = {k: ten_file(ai, t) for k, (ai, t) in cau.items() if (RA / ten_file(ai, t)).exists()}
    (RA / "danh-sach.js").write_text("// Tự sinh bởi thu-giong.py – đừng sửa tay.\nwindow.TT_AM = " + json.dumps(bang, ensure_ascii=False, indent=0) + ";\n", encoding="utf-8")
    print(f"xong: {len(bang)}/{len(cau)} câu có giọng" + (f"; chưa thu được {len(loi)} câu (game sẽ dùng giọng máy): " + "; ".join(loi[:5]) if loi else ""))

asyncio.run(main())
