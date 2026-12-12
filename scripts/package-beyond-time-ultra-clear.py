from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageCms, ImageDraw, ImageFont


Image.MAX_IMAGE_PIXELS = None

WORKSPACE = Path(r"C:\VScode\Ra---Ra")
PACKAGE = WORKSPACE / "deliverables" / "Beyond Time Ultra Clear"
FULL_PNG = PACKAGE / "01_Print_PNG" / "RA_RA_Beyond_Time_Back_UltraClear_V7_50x60cm_600PPI.png"
TEXTURE_16K = PACKAGE / "03_Editable_Master" / "Moon_Surface_UltraClear_V7_16K.png"


def srgb_bytes() -> bytes:
    return ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()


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


def font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    path = Path(r"C:\Windows\Fonts\arial.ttf")
    return ImageFont.truetype(str(path), size) if path.exists() else ImageFont.load_default()


def make_detail_sheet(art_crop: Image.Image, output_path: Path, icc: bytes) -> None:
    # Coordinates are measured from the exact 8504 × 5956 art-box crop.
    regions = [
        ("LEFT MOON / TIMELINE", (95, 2930, 1025, 3710)),
        ("RIGHT CRESCENT / SURFACE", (5550, 1370, 6580, 2450)),
        ("RIGHT MOON / TIMELINE", (6200, 2920, 7190, 3710)),
        ("ENDPOINT / LIGHT POINT", (7300, 2930, 8504, 3710)),
    ]
    sheet = Image.new("RGB", (2400, 1900), "#151515")
    draw = ImageDraw.Draw(sheet)
    draw.text((55, 35), "BEYOND TIME / ULTRA CLEAR V7 — 600 PPI DETAIL CHECK", font=font(46), fill="white")
    draw.text((55, 98), "Native production pixels enlarged only for inspection; black is proofing only.", font=font(26), fill="#cfcfcf")

    cells = [(55, 190), (1230, 190), (55, 1010), (1230, 1010)]
    for (label, box), (x, y) in zip(regions, cells):
        draw.text((x, y), label, font=font(27), fill="white")
        region = black_composite(art_crop.crop(box))
        region.thumbnail((1115, 690), Image.Resampling.LANCZOS)
        panel = Image.new("RGB", (1115, 690), "black")
        panel.paste(region, ((1115 - region.width) // 2, (690 - region.height) // 2))
        sheet.paste(panel, (x, y + 48))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output_path, quality=96, icc_profile=icc)


def split_moons(texture_path: Path, output_dir: Path, icc: bytes) -> dict[str, list[int]]:
    with Image.open(texture_path) as texture_image:
        texture = texture_image.convert("RGBA")
    width, height = texture.size
    split = round(width * 0.45)
    left_alpha = texture.getchannel("A").crop((0, 0, split, height))
    right_alpha = texture.getchannel("A").crop((split, 0, width, height))
    left_bbox = left_alpha.getbbox()
    right_bbox_local = right_alpha.getbbox()
    if left_bbox is None or right_bbox_local is None:
        raise RuntimeError("Could not identify both moon alpha regions")
    right_bbox = (
        right_bbox_local[0] + split,
        right_bbox_local[1],
        right_bbox_local[2] + split,
        right_bbox_local[3],
    )
    left = texture.crop(left_bbox)
    right = texture.crop(right_bbox)
    output_dir.mkdir(parents=True, exist_ok=True)
    save_png(left, output_dir / "Left_Moon_UltraClear_V7_16K_Field.png", icc)
    save_png(right, output_dir / "Right_Moon_UltraClear_V7_16K_Field.png", icc)
    return {"left_bbox_in_16k_field": list(left_bbox), "right_bbox_in_16k_field": list(right_bbox)}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def main() -> None:
    if not FULL_PNG.exists():
        raise FileNotFoundError(FULL_PNG)

    icc = srgb_bytes()
    with Image.open(FULL_PNG) as rendered_image:
        rendered = rendered_image.convert("RGBA")
    if rendered.size != (11811, 14173):
        raise RuntimeError(f"Unexpected render size: {rendered.size}")

    # Re-save the browser render with explicit print density and sRGB profile.
    tagged_path = FULL_PNG.with_name(FULL_PNG.stem + "_tagged.png")
    save_png(rendered, tagged_path, icc)
    tagged_path.replace(FULL_PNG)

    crop_width, crop_height = 8504, 5956
    crop_x = (rendered.width - crop_width) // 2
    crop_y = (rendered.height - crop_height) // 2
    art_crop = rendered.crop((crop_x, crop_y, crop_x + crop_width, crop_y + crop_height))
    crop_png = PACKAGE / "01_Print_PNG" / "RA_RA_Beyond_Time_Back_UltraClear_V7_ArtCrop_600PPI.png"
    save_png(art_crop, crop_png, icc)

    tiff_dir = PACKAGE / "02_Print_TIFF"
    full_tiff = tiff_dir / "RA_RA_Beyond_Time_Back_UltraClear_V7_50x60cm_600PPI_8bit.tif"
    crop_tiff = tiff_dir / "RA_RA_Beyond_Time_Back_UltraClear_V7_ArtCrop_600PPI_8bit.tif"
    save_tiff(rendered, full_tiff, icc)
    save_tiff(art_crop, crop_tiff, icc)

    proof_dir = PACKAGE / "04_Proofs"
    proof = black_composite(art_crop)
    proof.thumbnail((3000, 2200), Image.Resampling.LANCZOS)
    proof_dir.mkdir(parents=True, exist_ok=True)
    proof.save(proof_dir / "Back_Artwork_Black_Proof_V7.jpg", quality=97, icc_profile=icc)
    make_detail_sheet(art_crop, proof_dir / "Critical_Details_600PPI_V7.jpg", icc)

    split_boxes = split_moons(TEXTURE_16K, PACKAGE / "03_Editable_Master" / "Separate_Moons", icc)

    files = [FULL_PNG, crop_png, full_tiff, crop_tiff, TEXTURE_16K]
    manifest = {
        "version": "Ultra Clear V7",
        "canvas_mm": [500, 600],
        "canvas_px": [11811, 14173],
        "ppi": 600,
        "art_crop_px": [8504, 5956],
        "art_crop_mm": [360.0, 252.14],
        "color": "embedded sRGB",
        "alpha": "straight RGBA",
        "texture_master_px": [16000, 10360],
        "tiff_bit_depth": 8,
        "tiff_note": "Lossless 8-bit RGBA because the supplied and generated raster sources are 8-bit; no false 16-bit precision was manufactured.",
        "separate_moon_boxes": split_boxes,
        "sha256": {path.name: sha256(path) for path in files},
    }
    (PACKAGE / "Technical_Manifest_V7.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    print(f"full_png={FULL_PNG}")
    print(f"crop_png={crop_png}")
    print(f"full_tiff={full_tiff}")
    print(f"crop_tiff={crop_tiff}")
    print(f"proof_dir={proof_dir}")


if __name__ == "__main__":
    main()
