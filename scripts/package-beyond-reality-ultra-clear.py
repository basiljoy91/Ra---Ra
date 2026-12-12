from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageCms, ImageDraw, ImageFont


Image.MAX_IMAGE_PIXELS = None

WORKSPACE = Path(r"C:\VScode\Ra---Ra")
PACKAGE = WORKSPACE / "deliverables" / "Beyond Reality Ultra Clear"
FULL_PNG = PACKAGE / "01_Print_PNG" / "RA_RA_Beyond_Reality_Front_UltraClear_V3_50x60cm_600PPI.png"
TEXTURE = PACKAGE / "03_Editable_Master" / "Front_Eclipse_UltraClear_V3_12K.png"


def srgb_bytes() -> bytes:
    return ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()


def font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    path = Path(r"C:\Windows\Fonts\arial.ttf")
    return ImageFont.truetype(str(path), size) if path.exists() else ImageFont.load_default()


def save_png(image: Image.Image, path: Path, icc: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, dpi=(600, 600), icc_profile=icc, compress_level=3)


def save_tiff(image: Image.Image, path: Path, icc: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, dpi=(600, 600), icc_profile=icc, compression="tiff_adobe_deflate")


def black_composite(image: Image.Image) -> Image.Image:
    rgba = image.convert("RGBA")
    black = Image.new("RGBA", rgba.size, (0, 0, 0, 255))
    black.alpha_composite(rgba)
    return black.convert("RGB")


def make_detail_sheet(art: Image.Image, output: Path, icc: bytes) -> None:
    regions = [
        ("UPPER ECLIPSE / COMPLETE RIM", (800, 0, 4400, 950)),
        ("SUMMIT GLOW / CRATER DETAIL", (1850, 0, 3350, 720)),
        ("LEFT LIMB / TERMINATOR", (700, 120, 2200, 980)),
        ("RIGHT LIMB / TERMINATOR", (3000, 120, 4500, 980)),
    ]
    sheet = Image.new("RGB", (2400, 1900), "#151515")
    draw = ImageDraw.Draw(sheet)
    draw.text((55, 35), "BEYOND REALITY / ULTRA CLEAR V3 — 600 PPI DETAIL CHECK", font=font(43), fill="white")
    draw.text((55, 96), "Native production pixels enlarged for inspection; black is proofing only.", font=font(25), fill="#cfcfcf")
    cells = [(55, 190), (1230, 190), (55, 1010), (1230, 1010)]
    for (label, box), (x, y) in zip(regions, cells):
        draw.text((x, y), label, font=font(26), fill="white")
        crop = black_composite(art.crop(box))
        crop.thumbnail((1115, 690), Image.Resampling.LANCZOS)
        panel = Image.new("RGB", (1115, 690), "black")
        panel.paste(crop, ((1115 - crop.width) // 2, (690 - crop.height) // 2))
        sheet.paste(panel, (x, y + 48))
    output.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output, quality=96, icc_profile=icc)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def main() -> None:
    icc = srgb_bytes()
    with Image.open(FULL_PNG) as image:
        rendered = image.convert("RGBA")
    if rendered.size != (11811, 14173):
        raise RuntimeError(f"Unexpected render size: {rendered.size}")

    tagged = FULL_PNG.with_name(FULL_PNG.stem + "_tagged.png")
    save_png(rendered, tagged, icc)
    tagged.replace(FULL_PNG)

    crop_width, crop_height = 5197, 1973
    x = (rendered.width - crop_width) // 2
    y = (rendered.height - crop_height) // 2
    art = rendered.crop((x, y, x + crop_width, y + crop_height))
    crop_png = PACKAGE / "01_Print_PNG" / "RA_RA_Beyond_Reality_Front_UltraClear_V3_ArtCrop_600PPI.png"
    save_png(art, crop_png, icc)

    tiff_dir = PACKAGE / "02_Print_TIFF"
    full_tiff = tiff_dir / "RA_RA_Beyond_Reality_Front_UltraClear_V3_50x60cm_600PPI_8bit.tif"
    crop_tiff = tiff_dir / "RA_RA_Beyond_Reality_Front_UltraClear_V3_ArtCrop_600PPI_8bit.tif"
    save_tiff(rendered, full_tiff, icc)
    save_tiff(art, crop_tiff, icc)

    proof_dir = PACKAGE / "04_Proofs"
    proof_dir.mkdir(parents=True, exist_ok=True)
    proof = black_composite(art)
    proof.thumbnail((3200, 1800), Image.Resampling.LANCZOS)
    proof.save(proof_dir / "Front_Artwork_Black_Proof_V3.jpg", quality=97, icc_profile=icc)
    make_detail_sheet(art, proof_dir / "Critical_Details_600PPI_V3.jpg", icc)

    files = [FULL_PNG, crop_png, full_tiff, crop_tiff, TEXTURE]
    manifest = {
        "version": "Beyond Reality Ultra Clear V3",
        "placement": "Front",
        "canvas_mm": [500, 600],
        "canvas_px": [11811, 14173],
        "ppi": 600,
        "art_crop_px": [5197, 1973],
        "art_box_mm": [220.0, 83.54],
        "texture_master_px": [12000, 5193],
        "color": "embedded sRGB",
        "alpha": "straight RGBA",
        "tiff_bit_depth": 8,
        "tiff_note": "Lossless 8-bit RGBA because supplied and generated raster sources are 8-bit.",
        "sha256": {path.name: sha256(path) for path in files},
    }
    (PACKAGE / "Technical_Manifest_V3.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    print(f"full_png={FULL_PNG}")
    print(f"crop_png={crop_png}")
    print(f"full_tiff={full_tiff}")
    print(f"crop_tiff={crop_tiff}")
    print(f"proof_dir={proof_dir}")


if __name__ == "__main__":
    main()
