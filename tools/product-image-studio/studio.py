#!/usr/bin/env python3
"""
Product Image Studio — Newcastle Electronics

Turns manufacturer / catalogue product images into 2048 x 2048 studio-style
ecommerce photos on pure white, in two versions per product:

    <CODE>-Clean.png       no logo, no text
    <CODE>-Newcastle.png   same photo + official Newcastle logo, bottom-left

plus WebP copies for the website, a side-by-side comparison for every product,
a quality-control report, and notifications for the PA / Chief of Staff agent.

Everything runs locally and free: OpenCV EDSR super-resolution (faithful, it
does not invent detail) and the ISNet background-removal model. No paid API.

Usage
    python studio.py setup                 # one-time: download the two free models
    python studio.py run                   # process everything new in the inbox
    python studio.py run --force           # re-process even if already done
    python studio.py run --only "NC 860"   # just one product
    python studio.py status                # what is done / waiting / needs review
    python studio.py check-logo            # confirm the approved logo is in place

Originals are never modified, moved or overwritten.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.request
from dataclasses import dataclass, field, asdict
from pathlib import Path

import cv2
import numpy as np
import yaml

HERE = Path(__file__).resolve().parent

MODELS = {
    "EDSR_x4.pb": "https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x4.pb",
    "isnet-general-use.onnx": "https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx",
}


# --------------------------------------------------------------------------- config
def load_config(path: Path) -> dict:
    cfg = yaml.safe_load(path.read_text(encoding="utf-8"))
    def p(v):
        v = Path(os.path.expandvars(os.path.expanduser(str(v))))
        return v if v.is_absolute() else (path.parent / v).resolve()
    for k, v in cfg["paths"].items():
        cfg["paths"][k] = p(v)
    cfg["logo"]["file"] = p(cfg["logo"]["file"])
    return cfg


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def product_code(stem: str, urgent_prefix: str) -> tuple[str, bool]:
    s = stem.strip()
    urgent = s.upper().startswith(urgent_prefix.upper())
    if urgent:
        s = s[len(urgent_prefix):].lstrip(" _-")
    s = re.sub(r"[()\[\]{}]", " ", s)
    s = re.sub(r"[^A-Za-z0-9.]+", "-", s).strip("-")
    return s, urgent


# --------------------------------------------------------------------------- logo
@dataclass
class Logo:
    ok: bool
    rgba: np.ndarray | None
    problem: str = ""


def load_logo(cfg: dict) -> Logo:
    lc = cfg["logo"]
    f: Path = lc["file"]
    if not f.exists():
        return Logo(False, None, f"Official logo file not found at {f}")
    digest = sha256(f)
    if digest != lc["sha256"]:
        return Logo(False, None, f"Logo file at {f} is not the approved version (checksum {digest[:12]}... "
                                 f"expected {lc['sha256'][:12]}...). Branding stopped for review.")
    im = cv2.imread(str(f), cv2.IMREAD_UNCHANGED)
    if im is None or im.ndim != 3 or im.shape[2] != 4:
        # palette PNGs load as BGR in some OpenCV builds; go through Pillow to keep transparency
        from PIL import Image
        im = cv2.cvtColor(np.array(Image.open(f).convert("RGBA")), cv2.COLOR_RGBA2BGRA)
    h, w = im.shape[:2]
    if [w, h] != list(lc["expected_size"]):
        return Logo(False, None, f"Logo size {w}x{h} differs from approved {lc['expected_size']}")
    return Logo(True, im)


def logo_box(cfg: dict, size: int, logo: np.ndarray) -> tuple[int, int, int, int]:
    lc = cfg["logo"]
    lw = int(round(size * lc["width_pct"] / 100))
    lh = int(round(lw * logo.shape[0] / logo.shape[1]))
    m = int(round(size * lc["margin_pct"] / 100))
    pos = lc["position"]
    x = m if "left" in pos else size - m - lw
    y = size - m - lh if "bottom" in pos else m
    return x, y, lw, lh


def resize_rgba(img: np.ndarray, w: int, h: int) -> np.ndarray:
    """Premultiplied-alpha resize so edges stay clean (no dark or light fringe)."""
    f = img.astype(np.float32) / 255.0
    a = f[..., 3:4]
    pre = np.concatenate([f[..., :3] * a, a], axis=2)
    interp = cv2.INTER_AREA if w < img.shape[1] else cv2.INTER_LANCZOS4
    r = np.clip(cv2.resize(pre, (w, h), interpolation=interp), 0, 1)
    ra = r[..., 3:4]
    rgb = np.where(ra > 1e-4, r[..., :3] / np.maximum(ra, 1e-4), 0)
    return np.concatenate([rgb, ra], axis=2)  # float 0..1, straight alpha


def apply_logo(clean: np.ndarray, logo: np.ndarray, box, opacity: float) -> np.ndarray:
    x, y, w, h = box
    lg = resize_rgba(logo, w, h)
    out = clean.astype(np.float32) / 255.0
    a = lg[..., 3:4] * opacity
    roi = out[y:y + h, x:x + w]
    out[y:y + h, x:x + w] = lg[..., :3] * a + roi * (1 - a)
    return np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8)


# --------------------------------------------------------------------------- models
class Models:
    def __init__(self, cfg: dict):
        self.dir: Path = cfg["paths"]["models_dir"]
        self._sr = None
        self._seg = None

    def ensure(self, quiet=False) -> list[str]:
        missing = [n for n in MODELS if not (self.dir / n).exists()]
        return missing

    def download(self):
        self.dir.mkdir(parents=True, exist_ok=True)
        for name, url in MODELS.items():
            dest = self.dir / name
            if dest.exists() and dest.stat().st_size > 10_000:
                print(f"  ok   {name}")
                continue
            print(f"  get  {name} ...", flush=True)
            urllib.request.urlretrieve(url, dest)
            print(f"       {dest.stat().st_size/1e6:.1f} MB")

    def sr(self):
        if self._sr is None:
            if not hasattr(cv2, "dnn_superres"):
                raise RuntimeError("OpenCV without super-resolution. Run: pip uninstall -y opencv-python "
                                   "opencv-python-headless && pip install opencv-contrib-python-headless")
            s = cv2.dnn_superres.DnnSuperResImpl_create()
            s.readModel(str(self.dir / "EDSR_x4.pb"))
            s.setModel("edsr", 4)
            self._sr = s
        return self._sr

    def seg(self):
        if self._seg is None:
            import onnxruntime as ort
            self._seg = ort.InferenceSession(str(self.dir / "isnet-general-use.onnx"),
                                             providers=["CPUExecutionProvider"])
        return self._seg


# --------------------------------------------------------------------------- analysis
@dataclass
class Located:
    x: int
    y: int
    w: int
    h: int
    bg: tuple
    light_bg: bool
    ambiguous: bool
    note: str = ""


def read_image(path: Path) -> np.ndarray:
    data = np.fromfile(str(path), dtype=np.uint8)          # works with non-ASCII Windows paths
    im = cv2.imdecode(data, cv2.IMREAD_UNCHANGED)
    if im is None:
        raise ValueError("could not read image")
    if im.ndim == 2:
        im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    if im.shape[2] == 4:  # flatten transparency onto white
        a = im[..., 3:4].astype(np.float32) / 255
        im = (im[..., :3] * a + 255 * (1 - a)).astype(np.uint8)
    return im


def write_image(path: Path, img: np.ndarray, params=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    ok, buf = cv2.imencode(path.suffix, img, params or [])
    if not ok:
        raise IOError(f"could not encode {path}")
    buf.tofile(str(path))


def locate_product(im: np.ndarray) -> Located:
    """Find the product on a catalogue page and leave the spec table / labels behind."""
    H, W = im.shape[:2]
    border = np.concatenate([im[:4].reshape(-1, 3), im[-4:].reshape(-1, 3),
                             im[:, :4].reshape(-1, 3), im[:, -4:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    light = bool(bg.mean() > 200)
    diff = np.abs(im.astype(np.int16) - bg[None, None, :]).max(axis=2)
    fg = (diff > 22).astype(np.uint8)
    k = max(5, int(min(H, W) * 0.015)) | 1
    closed = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((k, k), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(closed)
    if n <= 1:
        return Located(0, 0, W, H, tuple(bg), light, True, "no product found")

    cands = []
    for i in range(1, n):
        x, y, w, h, area = st[i]
        if area < 0.01 * H * W:
            continue
        comp = lab[y:y + h, x:x + w] == i
        raw = fg[y:y + h, x:x + w][comp]
        density = raw.mean()                       # photos are dense, text tables are sparse
        sub = im[y:y + h, x:x + w][comp]
        tone_var = float(sub.std())                # photos have shading; text is flat
        fill = area / float(w * h)
        score = area * density * (0.5 + fill) * (1 + min(tone_var, 60) / 60)
        cands.append((score, i, x, y, w, h, density, fill))
    if not cands:
        return Located(0, 0, W, H, tuple(bg), light, True, "no product-sized region")
    cands.sort(reverse=True)
    s, i, x, y, w, h, density, fill = cands[0]
    ambiguous = len(cands) > 1 and cands[1][0] > 0.8 * s
    note = ""
    if ambiguous:
        note = "two similar-sized regions; check the crop is the product"
    pad = max(4, int(0.012 * max(w, h)))
    x0, y0 = max(0, x - pad), max(0, y - pad)
    x1, y1 = min(W, x + w + pad), min(H, y + h + pad)
    return Located(x0, y0, x1 - x0, y1 - y0, tuple(float(v) for v in bg), light, ambiguous, note)


def segment(models: Models, crop: np.ndarray, bg, light_bg: bool) -> np.ndarray:
    """Soft alpha 0..1 for the product inside the crop."""
    h, w = crop.shape[:2]
    sess = models.seg()
    inp = cv2.resize(crop, (1024, 1024), interpolation=cv2.INTER_AREA)
    x = cv2.cvtColor(inp, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    x = (x - 0.5) / 1.0
    x = x.transpose(2, 0, 1)[None]
    out = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
    out = (out - out.min()) / max(1e-6, out.max() - out.min())
    m_ai = cv2.resize(out, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1)

    diff = np.abs(crop.astype(np.float32) - np.array(bg, np.float32)[None, None]).max(axis=2)
    m_col = np.clip((diff - 10) / 25.0, 0, 1)
    alpha = np.maximum(m_ai, m_col) if light_bg else m_ai

    # fill enclosed holes (reflections on steel / glass must stay part of the product)
    hard = (alpha > 0.5).astype(np.uint8)
    flood = hard.copy()
    ff = np.zeros((h + 2, w + 2), np.uint8)
    for sx, sy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if flood[sy, sx] == 0:
            cv2.floodFill(flood, ff, (sx, sy), 2)
    holes = flood == 0
    alpha[holes] = 1.0
    # keep only the main object (drops stray specks)
    n, lab, st, _ = cv2.connectedComponentsWithStats((alpha > 0.5).astype(np.uint8))
    if n > 2:
        keep = 1 + np.argmax(st[1:, 4])
        for i in range(1, n):
            if i != keep and st[i, 4] < 0.002 * h * w:
                alpha[lab == i] = 0
    return alpha.astype(np.float32)


# --------------------------------------------------------------------------- enhancement
def enhance(img: np.ndarray, alpha: np.ndarray, ec: dict, mode: str) -> np.ndarray:
    lc = ec["local_contrast"] if mode == "standard" else 0.0
    amt = ec["sharpen_amount"] if mode == "standard" else 0.30
    out = img.copy()
    # dark glass / black finishes: lifting local contrast turns black into grey, so scale it down
    m = alpha > 0.5
    mean_l = float(cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[..., 0][m].mean()) if m.any() else 128
    lc *= float(np.clip((mean_l - 60) / 80, 0, 1))
    if lc > 0:
        lab = cv2.cvtColor(out, cv2.COLOR_BGR2LAB)
        clahe = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 8))
        L2 = clahe.apply(lab[..., 0])
        lab[..., 0] = cv2.addWeighted(lab[..., 0], 1 - lc, L2, lc, 0)
        out = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
    if amt > 0:
        sigma = max(1.0, img.shape[1] / 1400)
        blur = cv2.GaussianBlur(out, (0, 0), sigma)
        out = cv2.addWeighted(out, 1 + amt, blur, -amt, 0)
    return out


def build_canvas(cfg, models, src, loc: Located, mode: str):
    oc, ec = cfg["output"], cfg["enhance"]
    S = oc["size"]
    crop = src[loc.y:loc.y + loc.h, loc.x:loc.x + loc.w]
    alpha = segment(models, crop, loc.bg, loc.light_bg)

    # flatten crop onto white (removes any catalogue background colour)
    a3 = alpha[..., None]
    flat = (crop.astype(np.float32) * a3 + 255 * (1 - a3)).astype(np.uint8)

    # tight bbox of the product itself
    ys, xs = np.where(alpha > 0.5)
    by0, by1, bx0, bx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    p = 2
    by0, bx0 = max(0, by0 - p), max(0, bx0 - p)
    by1, bx1 = min(flat.shape[0], by1 + p), min(flat.shape[1], bx1 + p)
    flat, alpha = flat[by0:by1, bx0:bx1], alpha[by0:by1, bx0:bx1]
    src_crop = flat.copy()
    h, w = flat.shape[:2]

    maxw, maxh = S * oc["product_max_width_pct"] / 100, S * oc["product_max_height_pct"] / 100
    scale = min(maxw / w, maxh / h)
    tw, th = int(round(w * scale)), int(round(h * scale))

    use_sr = mode == "standard" and ec["super_resolution"] == "edsr" and scale > 1.3
    if use_sr:
        up = models.sr().upsample(flat)
        if scale > 6:  # very small source: second pass
            up = models.sr().upsample(cv2.resize(up, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA))
        prod = cv2.resize(up, (tw, th), interpolation=cv2.INTER_AREA if up.shape[1] > tw else cv2.INTER_LANCZOS4)
    else:
        prod = cv2.resize(flat, (tw, th), interpolation=cv2.INTER_LANCZOS4)
    a = cv2.resize(alpha, (tw, th), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    a = cv2.GaussianBlur(a, (0, 0), max(0.6, scale * 0.25)).clip(0, 1)
    a = np.clip((a - 0.5) * 1.6 + 0.5, 0, 1)  # firm edge, slight feather
    prod = enhance(prod, a, ec, mode)

    # placement
    cx = S // 2
    cy = int(S * oc["product_center_y_pct"] / 100)
    x0, y0 = cx - tw // 2, cy - th // 2
    A = np.zeros((S, S), np.float32)
    A[y0:y0 + th, x0:x0 + tw] = a
    P = np.full((S, S, 3), 255, np.uint8)
    P[y0:y0 + th, x0:x0 + tw] = prod

    # subtle natural shadow beneath the product
    so = ec["shadow_opacity"]
    sh = np.zeros((S, S), np.float32)
    drop = np.zeros_like(A)
    dy = int(S * 0.008)
    drop[dy:] = A[:-dy]
    sh += cv2.GaussianBlur(drop, (0, 0), S * 0.010) * 0.45
    ell = np.zeros_like(A)
    rows = np.where(A.max(axis=1) > 0.5)[0]
    bottom = rows.max() if len(rows) else cy + th // 2
    cv2.ellipse(ell, (cx, int(bottom + S * 0.004)), (int(tw * 0.47), int(S * 0.016)), 0, 0, 360, 1.0, -1)
    sh += cv2.GaussianBlur(ell, (0, 0), S * 0.012) * 0.55
    sh = np.clip(sh * so, 0, 1)
    sh[sh < 0.6 / 255] = 0

    bgc = np.full((S, S, 3), 255.0, np.float32) * (1 - sh[..., None])
    A3 = A[..., None]
    clean = np.clip(P.astype(np.float32) * A3 + bgc * (1 - A3) + 0.5, 0, 255).astype(np.uint8)
    nosh = np.clip(P.astype(np.float32) * A3 + 255 * (1 - A3) + 0.5, 0, 255).astype(np.uint8)
    info = dict(placed=(x0, y0, tw, th), scale=round(scale, 3), super_resolution=use_sr,
                source_crop_px=[w, h], shadow=sh)
    return clean, nosh, A, src_crop, alpha, info


# --------------------------------------------------------------------------- QC
def lab_de(a: np.ndarray, b: np.ndarray, mask: np.ndarray) -> float:
    la = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(np.float32)
    lb = cv2.cvtColor(b, cv2.COLOR_BGR2LAB).astype(np.float32)
    for L in (la, lb):
        L[..., 0] *= 100 / 255
        L[..., 1:] -= 128
    d = np.sqrt(((la - lb) ** 2).sum(axis=2))
    return float(d[mask].mean()) if mask.any() else 0.0


def accuracy_checks(cfg, nosh, A, info, src_crop, src_alpha) -> dict:
    from skimage.metrics import structural_similarity as ssim
    qc = cfg["qc"]
    x0, y0, tw, th = info["placed"]
    out = nosh[y0:y0 + th, x0:x0 + tw]
    h, w = src_crop.shape[:2]
    down = cv2.resize(out, (w, h), interpolation=cv2.INTER_AREA)
    g1 = cv2.cvtColor(src_crop, cv2.COLOR_BGR2GRAY)
    g2 = cv2.cvtColor(down, cv2.COLOR_BGR2GRAY)
    s = float(ssim(g1, g2, data_range=255))
    e1 = cv2.Canny(cv2.GaussianBlur(g1, (3, 3), 0), 50, 140) > 0
    e2 = cv2.Canny(cv2.GaussianBlur(g2, (3, 3), 0), 50, 140) > 0
    e2d = cv2.dilate(e2.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    edge = float((e1 & e2d).sum() / max(1, e1.sum()))
    m = cv2.erode((src_alpha > 0.5).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    de = lab_de(src_crop, down, m)
    ys, xs = np.where(src_alpha > 0.5)
    ar_src = (xs.max() - xs.min() + 1) / (ys.max() - ys.min() + 1)
    ys2, xs2 = np.where(A > 0.5)
    ar_out = (xs2.max() - xs2.min() + 1) / (ys2.max() - ys2.min() + 1)
    arc = abs(ar_out / ar_src - 1) * 100
    # sharpness: Laplacian variance vs a plain upscale of the original
    plain = cv2.resize(src_crop, (tw, th), interpolation=cv2.INTER_LANCZOS4)
    sh_out = cv2.Laplacian(cv2.cvtColor(out, cv2.COLOR_BGR2GRAY), cv2.CV_64F).var()
    sh_src = cv2.Laplacian(cv2.cvtColor(plain, cv2.COLOR_BGR2GRAY), cv2.CV_64F).var()
    checks = {
        "structural_similarity": (round(s, 3), s >= qc["min_structural_similarity"]),
        "edge_match": (round(edge, 3), edge >= qc["min_edge_match"]),
        "colour_shift_dE": (round(de, 2), de <= qc["max_colour_shift"]),
        "aspect_change_pct": (round(arc, 2), arc <= qc["max_aspect_change_pct"]),
        "sharpness_gain": (round(sh_out / max(sh_src, 1e-6), 2), sh_out >= 0.95 * sh_src),
    }
    return checks


def background_checks(cfg, clean, A, shadow) -> dict:
    S = clean.shape[0]
    b = int(S * 0.04)
    band = np.ones((S, S), bool)
    band[b:-b, b:-b] = False
    white = (clean == 255).all(axis=2)
    pct = float(white[band].mean() * 100)
    # everywhere that is neither product nor the intended soft shadow must be exactly #FFFFFF
    prod = cv2.dilate((A > 0.002).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    far = ~prod & (shadow <= 0)
    far_white = float(white[far].mean() * 100)
    return {
        "pure_white_border_pct": (round(pct, 2), pct >= cfg["qc"]["min_pure_white_border_pct"]),
        "pure_white_outside_product_and_shadow_pct": (round(far_white, 3), far_white >= 99.9),
        "background_hex": ("#FFFFFF", True),
    }


def logo_checks(cfg, clean, branded, A, box, logo) -> dict:
    S = clean.shape[0]
    x, y, w, h = box
    changed = (clean != branded).any(axis=2)
    ys, xs = np.where(changed)
    inside = True
    if len(xs):
        inside = xs.min() >= x and xs.max() < x + w and ys.min() >= y and ys.max() < y + h
    # rendered logo extent (non-white pixels) vs expected
    ar_expected = logo.shape[1] / logo.shape[0]
    ar_box = w / h
    gap = int(S * cfg["logo"]["min_gap_to_product_pct"] / 100)
    prod = cv2.dilate((A > 0.02).astype(np.uint8), np.ones((2 * gap + 1,) * 2, np.uint8)) > 0
    overlap = bool(prod[y:y + h, x:x + w].any())
    expected_w = int(round(S * cfg["logo"]["width_pct"] / 100))
    m = int(round(S * cfg["logo"]["margin_pct"] / 100))
    return {
        "official_logo_checksum": (cfg["logo"]["sha256"][:12], True),
        "position": (f"{cfg['logo']['position']} x={x} y={y}", inside and x == m and y + h == S - m),
        "size_px": (f"{w}x{h}", w == expected_w),
        "aspect_ratio_error_pct": (round(abs(ar_box / ar_expected - 1) * 100, 2), abs(ar_box / ar_expected - 1) < 0.01),
        "clear_of_product": ("no overlap" if not overlap else "OVERLAPS PRODUCT", not overlap),
        "changes_only_in_logo_area": (inside, inside),
    }


# --------------------------------------------------------------------------- outputs
def save_outputs(cfg, code, clean, branded, folder_root: Path) -> dict:
    files = {}
    p_clean = folder_root / "clean" / f"{code}-Clean.png"
    write_image(p_clean, clean, [cv2.IMWRITE_PNG_COMPRESSION, 6])
    files["clean_png"] = p_clean
    if branded is not None:
        p_brand = folder_root / "newcastle" / f"{code}-Newcastle.png"
        write_image(p_brand, branded, [cv2.IMWRITE_PNG_COMPRESSION, 6])
        files["newcastle_png"] = p_brand
    for spec in cfg["output"]["webp"]:
        for tag, img in (("Clean", clean), ("Newcastle", branded)):
            if img is None:
                continue
            small = cv2.resize(img, (spec["size"], spec["size"]), interpolation=cv2.INTER_AREA)
            p = folder_root / spec["folder"] / f"{code}-{tag}.webp"
            write_image(p, small, [cv2.IMWRITE_WEBP_QUALITY, spec["quality"]])
            files[f"{tag.lower()}_webp_{spec['size']}"] = p
    return files


def comparison_sheet(src_full, loc, clean, branded, code, path: Path):
    H = 640
    def fit(img):
        s = H / img.shape[0]
        return cv2.resize(img, (int(img.shape[1] * s), H), interpolation=cv2.INTER_AREA)
    o = src_full.copy()
    cv2.rectangle(o, (loc.x, loc.y), (loc.x + loc.w, loc.y + loc.h), (0, 0, 255), 2)
    tiles = [fit(o), fit(clean)] + ([fit(branded)] if branded is not None else [])
    gap = np.full((H, 16, 3), 235, np.uint8)
    row = tiles[0]
    for t in tiles[1:]:
        row = np.hstack([row, gap, t])
    bar = np.full((44, row.shape[1], 3), 255, np.uint8)
    labels = ["ORIGINAL (red box = detected product)", "CLEAN", "NEWCASTLE"]
    xpos = 0
    for t, lab in zip(tiles, labels):
        cv2.putText(bar, lab, (xpos + 10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (40, 40, 40), 2, cv2.LINE_AA)
        xpos += t.shape[1] + 16
    cv2.putText(bar, code, (row.shape[1] - 220, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 2, cv2.LINE_AA)
    write_image(path, np.vstack([bar, row]), [cv2.IMWRITE_JPEG_QUALITY, 88])


# --------------------------------------------------------------------------- PA notifications
class PA:
    def __init__(self, cfg, batch_id):
        self.dir: Path = cfg["paths"]["pa_outbox"]
        self.dir.mkdir(parents=True, exist_ok=True)
        self.batch = batch_id
        self.events = []

    def notify(self, kind: str, severity: str, message: str, **data):
        ev = dict(time=dt.datetime.now().astimezone().isoformat(timespec="seconds"), batch=self.batch,
                  type=kind, severity=severity, message=message, **data)
        self.events.append(ev)
        with open(self.dir / "events.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps(ev, default=str) + "\n")
        url = os.environ.get("PA_WEBHOOK_URL")
        if url:  # optional: post to a PA endpoint if one is configured
            try:
                req = urllib.request.Request(url, data=json.dumps(ev, default=str).encode(),
                                             headers={"Content-Type": "application/json"})
                urllib.request.urlopen(req, timeout=10)
            except Exception as e:  # never let a notification failure stop the batch
                print(f"  (PA webhook failed: {e})")


# --------------------------------------------------------------------------- ledger
def ledger_path(cfg):
    return cfg["paths"]["output_dir"] / "reports" / "ledger.json"


def load_ledger(cfg) -> dict:
    p = ledger_path(cfg)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def save_ledger(cfg, led):
    p = ledger_path(cfg)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(led, indent=2, default=str), encoding="utf-8")


def scan(cfg, input_dir: Path, only=None):
    exts = {e.lower() for e in cfg["supported_extensions"]}
    files = [p for p in sorted(input_dir.iterdir()) if p.is_file() and p.suffix.lower() in exts]
    if only:
        wanted = {o.lower().strip() for o in only}
        files = [p for p in files if p.stem.lower().strip() in wanted
                 or product_code(p.stem, cfg["urgent_prefix"])[0].lower() in {product_code(o, '')[0].lower() for o in only}]
    items = []
    for p in files:
        code, urgent = product_code(p.stem, cfg["urgent_prefix"])
        items.append((not urgent, p.name.lower(), p, code, urgent))
    items.sort()
    return [(p, code, urgent) for _, _, p, code, urgent in items]


# --------------------------------------------------------------------------- run
@dataclass
class Result:
    code: str
    source: str
    urgent: bool
    status: str = "pending"        # approved | manual_review | failed
    mode: str = ""
    branded: bool = False
    notes: list = field(default_factory=list)
    checks: dict = field(default_factory=dict)
    files: dict = field(default_factory=dict)
    seconds: float = 0.0


def process_one(cfg, models, logo: Logo, path: Path, code: str, urgent: bool, out_root: Path, review_root: Path) -> Result:
    t0 = time.time()
    r = Result(code=code, source=str(path), urgent=urgent)
    src = read_image(path)
    loc = locate_product(src)
    if loc.note:
        r.notes.append(loc.note)
    if min(loc.w, loc.h) < 120:
        r.notes.append(f"source product is only {loc.w}x{loc.h}px; detail is limited")

    attempts = ["standard", "conservative"] if cfg["enhance"]["mode"] == "standard" else ["conservative"]
    for mode in attempts:
        clean, nosh, A, src_crop, src_alpha, info = build_canvas(cfg, models, src, loc, mode)
        acc = accuracy_checks(cfg, nosh, A, info, src_crop, src_alpha)
        bgc = background_checks(cfg, clean, A, info.pop("shadow"))
        r.mode = mode
        r.checks = {"product_accuracy": acc, "background": bgc, "render": {k: (v, True) for k, v in info.items()}}
        if all(ok for _, ok in acc.values()):
            break
        r.notes.append(f"{mode} edit changed the product too much; retrying more conservatively"
                       if mode == "standard" else "conservative edit also failed accuracy checks")

    branded = None
    if logo.ok:
        box = logo_box(cfg, clean.shape[0], logo.rgba)
        branded = apply_logo(clean, logo.rgba, box, cfg["logo"]["opacity"])
        r.checks["logo"] = logo_checks(cfg, clean, branded, A, box, logo.rgba)
    else:
        r.notes.append("branded version not made: " + logo.problem)

    groups_ok = {g: all(ok for _, ok in c.values()) for g, c in r.checks.items()}
    accurate = groups_ok["product_accuracy"]
    good = all(groups_ok.values()) and not loc.ambiguous
    r.branded = branded is not None and groups_ok.get("logo", False)

    dest = out_root if good else review_root
    r.status = "approved" if good else ("manual_review" if accurate or loc.ambiguous else "failed")
    if branded is not None and not groups_ok.get("logo", False):
        r.notes.append("logo check failed; branded copy is in review")
    r.files = {k: str(v) for k, v in save_outputs(cfg, code, clean, branded, dest).items()}
    cmp_path = (out_root if good else review_root) / "compare" / f"{code}-compare.jpg"
    comparison_sheet(src, loc, clean, branded, code, cmp_path)
    r.files["comparison"] = str(cmp_path)
    r.seconds = round(time.time() - t0, 1)
    return r


def fmt(v):
    return "PASS" if v else "FAIL"


def write_report(cfg, batch_id, results: list[Result], logo: Logo, report_dir: Path):
    report_dir.mkdir(parents=True, exist_ok=True)
    data = dict(batch=batch_id, logo_ok=logo.ok, logo_problem=logo.problem,
                logo_file=str(cfg["logo"]["file"]), results=[asdict(r) for r in results])
    (report_dir / "report.json").write_text(json.dumps(data, indent=2, default=str), encoding="utf-8")

    approved = [r for r in results if r.status == "approved"]
    review = [r for r in results if r.status != "approved"]
    md = [f"# Product Image Studio - batch {batch_id}", "",
          f"- Products processed: **{len(results)}**",
          f"- Approved (Clean + Newcastle ready): **{len(approved)}**",
          f"- Needs manual review: **{len(review)}**",
          f"- Official logo: **{'found and verified' if logo.ok else 'NOT AVAILABLE - ' + logo.problem}**",
          "", "| Product | Status | Mode | Similarity | Edges | Colour dE | Logo | Time |",
          "|---|---|---|---|---|---|---|---|"]
    for r in results:
        a = r.checks.get("product_accuracy", {})
        lg = r.checks.get("logo")
        lgs = "-" if lg is None else fmt(all(ok for _, ok in lg.values()))
        md.append(f"| {r.code}{' (URGENT)' if r.urgent else ''} | {r.status} | {r.mode} | "
                  f"{a.get('structural_similarity', ('-',))[0]} | {a.get('edge_match', ('-',))[0]} | "
                  f"{a.get('colour_shift_dE', ('-',))[0]} | {lgs} | {r.seconds}s |")
    md.append("")
    for r in results:
        md.append(f"## {r.code} - {r.status}")
        for g, c in r.checks.items():
            md.append(f"- **{g}**: " + "; ".join(f"{k} {v} {'ok' if ok else 'FAIL'}" for k, (v, ok) in c.items()))
        for n in r.notes:
            md.append(f"- note: {n}")
        md.append(f"- comparison: `{r.files.get('comparison')}`")
        md.append("")
    md.append("Visual check still required: open each comparison image and confirm burner count, burner "
              "positions, knob count and shape match the original before publishing.")
    (report_dir / "report.md").write_text("\n".join(md), encoding="utf-8")

    def rel(p):
        try:
            return Path(os.path.relpath(p, report_dir)).as_posix()
        except ValueError:
            return Path(p).as_uri()
    cards = []
    for r in results:
        colour = "#1a7f37" if r.status == "approved" else "#b54708"
        cards.append(f"""<section><h2>{html.escape(r.code)} <span style="color:{colour}">{r.status}</span></h2>
<img src="{html.escape(rel(r.files['comparison']))}" loading="lazy">
<p>{html.escape(' | '.join(r.notes) or 'All automatic checks passed.')}</p></section>""")
    (report_dir / "report.html").write_text(f"""<!doctype html><meta charset="utf-8">
<title>Product Image Studio - {batch_id}</title>
<style>body{{font:15px/1.5 system-ui,sans-serif;max-width:1500px;margin:24px auto;padding:0 16px;color:#222}}
img{{max-width:100%;border:1px solid #ddd}}section{{margin:28px 0}}h2{{font-size:18px}}</style>
<h1>Product Image Studio &mdash; batch {batch_id}</h1>
<p>{len(approved)} approved, {len(review)} for review. Logo: {'verified' if logo.ok else html.escape(logo.problem)}.</p>
{''.join(cards)}""", encoding="utf-8")
    return report_dir / "report.md"


def cmd_run(cfg, args):
    models = Models(cfg)
    missing = models.ensure()
    if missing:
        print("Models missing: " + ", ".join(missing) + "\nRun:  python studio.py setup")
        return 2
    input_dir = Path(args.input).resolve() if args.input else cfg["paths"]["input_dir"]
    if not input_dir.exists():
        print(f"Input folder not found: {input_dir}")
        return 2
    batch_id = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    out_root = cfg["paths"]["output_dir"]
    review_root = cfg["paths"]["review_dir"]
    pa = PA(cfg, batch_id)
    led = load_ledger(cfg)

    logo = load_logo(cfg)
    if not logo.ok:
        print("WARNING: " + logo.problem)
        pa.notify("logo_missing", "high", logo.problem + " Clean images will still be made; branded images are on hold.")

    todo = []
    for p, code, urgent in scan(cfg, input_dir, args.only):
        digest = sha256(p)
        prev = led.get(digest)
        if prev and prev.get("status") == "approved" and not args.force:
            continue
        todo.append((p, code, urgent, digest))
    if not todo:
        print("Nothing new to process.")
        return 0
    print(f"Batch {batch_id}: {len(todo)} image(s) from {input_dir}")
    results = []
    for p, code, urgent, digest in todo:
        print(f"- {code}{' [URGENT]' if urgent else ''} ...", flush=True)
        led[digest] = dict(code=code, source=str(p), status="in_progress", batch=batch_id)
        save_ledger(cfg, led)
        try:
            r = process_one(cfg, models, logo, p, code, urgent, out_root, review_root)
        except Exception as e:
            r = Result(code=code, source=str(p), urgent=urgent, status="failed", notes=[f"error: {e}"])
        results.append(r)
        led[digest] = dict(code=code, source=str(p), status=r.status, batch=batch_id,
                           branded=r.branded, files=r.files, notes=r.notes)
        save_ledger(cfg, led)
        print(f"    {r.status} ({r.mode}, {r.seconds}s)" + (f" - {'; '.join(r.notes)}" if r.notes else ""))
        if r.status != "approved":
            pa.notify("qc_failed" if r.status == "failed" else "manual_review",
                      "high" if urgent else "medium",
                      f"{code} needs a human check: {'; '.join(r.notes) or 'automatic checks did not all pass'}",
                      product=code, urgent=urgent, comparison=r.files.get("comparison"))

    report = write_report(cfg, batch_id, results, logo, out_root / "reports" / batch_id)
    approved = [r.code for r in results if r.status == "approved"]
    branded = [r.code for r in results if r.branded and r.status == "approved"]
    review = [r.code for r in results if r.status != "approved"]
    pa.notify("batch_enhanced", "info", f"{len(approved)} of {len(results)} product images enhanced and approved.",
              approved=approved, needs_review=review, urgent=[r.code for r in results if r.urgent],
              report=str(report))
    if branded:
        pa.notify("branded_generated", "info", f"Newcastle-branded versions ready for {len(branded)} product(s).",
                  products=branded, folder=str(out_root / "newcastle"))
    summary = [f"# Image batch {batch_id}", "",
               f"Approved: {', '.join(approved) or 'none'}",
               f"Branded with logo: {', '.join(branded) or 'none'}",
               f"Needs review: {', '.join(review) or 'none'}",
               f"Logo: {'verified' if logo.ok else logo.problem}",
               f"Report: {report}", "",
               "Nothing has been uploaded to the website. Publishing needs Elvis's approval."]
    (cfg["paths"]["pa_outbox"] / "latest-batch.md").write_text("\n".join(summary), encoding="utf-8")
    print(f"\nReport: {report}\nPA summary: {cfg['paths']['pa_outbox'] / 'latest-batch.md'}")
    return 0


def cmd_status(cfg, args):
    led = load_ledger(cfg)
    input_dir = Path(args.input).resolve() if args.input else cfg["paths"]["input_dir"]
    seen = {}
    for d, e in led.items():
        seen[e["source"]] = e
    waiting = []
    if input_dir.exists():
        for p, code, urgent in scan(cfg, input_dir):
            e = led.get(sha256(p))
            if not e or e["status"] in ("in_progress",):
                waiting.append(code + (" [URGENT]" if urgent else ""))
    by = {}
    for e in led.values():
        by.setdefault(e["status"], []).append(e["code"])
    for k in ("approved", "manual_review", "failed", "in_progress"):
        print(f"{k:14} {len(by.get(k, [])):3}  {', '.join(sorted(by.get(k, [])))}")
    print(f"{'waiting':14} {len(waiting):3}  {', '.join(waiting)}")
    logo = load_logo(cfg)
    print("logo           " + ("verified" if logo.ok else logo.problem))
    return 0


def cmd_check_logo(cfg, args):
    logo = load_logo(cfg)
    if logo.ok:
        S = cfg["output"]["size"]
        x, y, w, h = logo_box(cfg, S, logo.rgba)
        print(f"Official logo OK: {cfg['logo']['file']}\n  placement on {S}px image: {cfg['logo']['position']}, "
              f"x={x} y={y} size {w}x{h}px, opacity {cfg['logo']['opacity']}")
        return 0
    print("LOGO PROBLEM: " + logo.problem)
    PA(cfg, "logo-check").notify("logo_missing", "high", logo.problem)
    return 1


def main(argv=None):
    ap = argparse.ArgumentParser(description="Newcastle Electronics Product Image Studio")
    ap.add_argument("--config", default=str(HERE / "config.yaml"))
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("setup")
    r = sub.add_parser("run")
    r.add_argument("--input")
    r.add_argument("--only", nargs="+")
    r.add_argument("--force", action="store_true")
    s = sub.add_parser("status")
    s.add_argument("--input")
    sub.add_parser("check-logo")
    args = ap.parse_args(argv)
    cfg = load_config(Path(args.config))
    if args.cmd == "setup":
        Models(cfg).download()
        print("Setup complete.")
        return 0
    return {"run": cmd_run, "status": cmd_status, "check-logo": cmd_check_logo}[args.cmd](cfg, args)


if __name__ == "__main__":
    sys.exit(main())
