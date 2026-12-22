"""Xử lý hình Thị Trấn Hello (bản đồ đi dạo).

Nguồn: 3-tai-san/thi-tran/goc/<ten>.png.raw.png  (ảnh GPT vẽ, nền trong suốt sẵn)
Ra:    4-dung/app/thi-tran/hinh/<id>.webp      (cắt sát, thu nhỏ, webp có kênh trong suốt)

- Hình đơn (nhà, trường...): cắt sát rồi thu nhỏ.
- Hình gộp (cây, đồ đường phố, người...): tách từng món theo vùng liền nhau, xếp theo thứ tự đọc
  (trên→dưới, trái→phải), đặt tên theo danh sách TAM bên dưới.

Chạy: python thi-tran/xu-ly-hinh.py [ten ...]   (không ghi tên = làm hết)
"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageFilter

APP = pathlib.Path(__file__).resolve().parent.parent
GOC = APP.parent.parent / "3-tai-san" / "thi-tran" / "goc"
RA = APP / "thi-tran" / "hinh"
RA.mkdir(parents=True, exist_ok=True)

DON = {  # ten -> (id, cạnh dài tối đa)
    "nha": ("nha", 900), "truong": ("truong", 1100), "sieu-thi": ("sieu-thi", 1000),
    "tiem-banh": ("tiem-banh", 800), "quan-an": ("quan-an", 850), "vui-choi": ("vui-choi", 1000),
    "tram-bus": ("tram-bus", 640), "dai-phun-nuoc": ("dai-phun-nuoc", 700), "xe-buyt": ("xe-buyt", 900), "xe-buyt-trai": ("xe-buyt-trai", 900),
}
TAM = {  # ten -> (số hàng, [id theo thứ tự đọc], cạnh dài tối đa)
    "cay": (3, ["cay-tron", "cay-cao", "cay-hoa", "cay-tao", "cay-dua", "bui-xanh", "bui-hoa", "khom-hoa", "da"], 520),
    "do-pho": (3, ["den-duong", "ghe", "den-giao-thong", "thung-rac", "xe-kem", "bong-bay", "bien-chi-duong", "tru-nuoc", "chau-cay"], 480),
    "xe": (2, ["oto-do", "oto-xanh", "taxi", "xe-dap", "xe-may", "xe-tai"], 520),
    "dong-vat": (3, ["cho", "meo", "ga", "vit-con", "buom", "chim-se", "kiki", "tho", "soc"], 320),
    "do-an": (3, ["tao", "banh-mi", "banh-kem", "chuoi", "kem", "cam", "ca-rot", "bong", "qua"], 260),
    "be-trai": (1, ["be-trai-truoc", "be-trai-ngang", "be-trai-sau"], 420),
    "be-gai": (1, ["be-gai-truoc", "be-gai-ngang", "be-gai-sau"], 420),
    "nguoi-nha": (1, ["me", "bo", "ong", "ba"], 460),
    "nguoi-pho": (1, ["co-hoa", "canh-sat", "tho-banh", "co-ban-hang", "nam"], 460),
}


def mo(ten):
    p = GOC / f"{ten}.png.raw.png"
    if not p.exists():
        p = GOC / f"{ten}.png"
    im = Image.open(p).convert("RGBA")
    a = np.array(im)
    al = a[:, :, 3]
    al[al < 14] = 0                       # bỏ bụi mờ
    al[al > 242] = 255                    # thân hình đặc hẳn (ảnh GPT hay để 250-254)
    a[al == 0, :3] = 0
    return Image.fromarray(a)


def cat_sat(im, le=6):
    bb = im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - le), max(0, y0 - le), min(im.width, x1 + le), min(im.height, y1 + le)))


def thu_nho(im, canh):
    r = canh / max(im.size)
    if r < 1:
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    return im


def luu(im, id_):
    p = RA / f"{id_}.webp"
    im.save(p, "WEBP", quality=86, method=6)
    print(f"  {id_}.webp {im.size[0]}x{im.size[1]} {p.stat().st_size // 1024}KB")


def tach(im, so_hang, so_mon):
    """Tách các món: mặt nạ alpha → nở to cho dính các mảnh rời của cùng 1 món → vùng liền nhau."""
    nho = 4
    m = im.getchannel("A").resize((im.width // nho, im.height // nho)).point(lambda v: 255 if v > 30 else 0)
    m = m.filter(ImageFilter.MaxFilter(3))
    arr = np.array(m) > 0
    h, w = arr.shape
    nhan = np.zeros((h, w), np.int32)
    vung = []
    for y in range(h):
        for x in range(w):
            if arr[y, x] and not nhan[y, x]:
                k = len(vung) + 1
                st = [(y, x)]; nhan[y, x] = k
                x0 = x1 = x; y0 = y1 = y; n = 0
                while st:
                    cy, cx = st.pop(); n += 1
                    x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and arr[ny, nx] and not nhan[ny, nx]:
                            nhan[ny, nx] = k; st.append((ny, nx))
                vung.append((n, x0, y0, x1, y1, k))
    vung.sort(reverse=True)
    lon = vung[0][0]
    # mảnh nhỏ nằm sát 1 món lớn (quả táo rơi, cánh hoa...) thì nhập vào món đó
    chinh = [v for v in vung if v[0] > lon * 0.04]
    for v in vung:
        if v in chinh:
            continue
        cx, cy = (v[1] + v[3]) / 2, (v[2] + v[4]) / 2
        for c in chinh:
            if c[1] - 8 <= cx <= c[3] + 8 and c[2] - 8 <= cy <= c[4] + 8:
                nhan[nhan == v[5]] = c[5]; break
    vung = chinh[:so_mon]
    # xếp theo thứ tự đọc: món có tâm y cách nhau hơn nửa chiều cao trung bình thì sang hàng mới
    vung.sort(key=lambda v: (v[2] + v[4]) / 2)
    cao_tb = sum(v[4] - v[2] for v in vung) / len(vung)
    hang = [[vung[0]]]
    for v in vung[1:]:
        if (v[2] + v[4]) / 2 - (hang[-1][-1][2] + hang[-1][-1][4]) / 2 > cao_tb * 0.5:
            hang.append([])
        hang[-1].append(v)
    ket = []
    for hg in hang:
        for n, x0, y0, x1, y1, k in sorted(hg, key=lambda v: (v[1] + v[3]) / 2):
            mask = Image.fromarray(((nhan == k) * 255).astype(np.uint8)).resize(im.size, Image.NEAREST)
            mon = Image.new("RGBA", im.size)
            mon.paste(im, (0, 0), mask)
            ket.append(cat_sat(mon))
    return ket


def lam(ten):
    if ten in DON:
        id_, canh = DON[ten]
        luu(thu_nho(cat_sat(mo(ten)), canh), id_)
    elif ten in TAM:
        so_hang, ids, canh = TAM[ten]
        mons = tach(mo(ten), so_hang, len(ids))
        if len(mons) != len(ids):
            print(f"  !! {ten}: tách được {len(mons)} món, cần {len(ids)}")
        for id_, mon in zip(ids, mons):
            luu(thu_nho(mon, canh), id_)
    elif ten == "co":
        im = Image.open(GOC / "co.png").convert("RGB").resize((512, 512), Image.LANCZOS)
        im.save(RA / "co.webp", "WEBP", quality=80)
        print("  co.webp")


if __name__ == "__main__":
    ds = sys.argv[1:] or [*DON, *TAM, "co"]
    for t in ds:
        if not ((GOC / f"{t}.png.raw.png").exists() or (GOC / f"{t}.png").exists()):
            print(f"{t}: chưa có hình"); continue
        print(t); lam(t)
