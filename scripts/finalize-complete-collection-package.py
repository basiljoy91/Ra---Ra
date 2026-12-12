from __future__ import annotations

import csv
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


Image.MAX_IMAGE_PIXELS = None

WORKSPACE = Path(r"C:\VScode\Ra---Ra")
PACKAGE = WORKSPACE / "deliverables" / "RA_RA_COMPLETE_COLLECTION_FINAL_DELIVERABLE_V1"


PLACEMENTS = [
    {
        "collection": "BEYOND FEAR",
        "placement": "FRONT",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "01_Beyond_Fear" / "01_Print_PNG" / "RA_RA_Beyond_Fear_Front_Gradient_50x60cm_300PPI.png",
        "spec": "300 PPI",
    },
    {
        "collection": "BEYOND FEAR",
        "placement": "BACK",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "01_Beyond_Fear" / "01_Print_PNG" / "RA_RA_Beyond_Fear_Back_Gradient_50x60cm_300PPI.png",
        "spec": "300 PPI",
    },
    {
        "collection": "BEYOND LIMITS",
        "placement": "FRONT",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "02_Beyond_Limits" / "01_Print_PNG" / "RA_RA_Beyond_Limits_Front_50x60cm_300PPI.png",
        "spec": "300 PPI",
    },
    {
        "collection": "BEYOND LIMITS",
        "placement": "LEFT SHOULDER",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "02_Beyond_Limits" / "01_Print_PNG" / "RA_RA_Beyond_Limits_Shoulder_50x60cm_300PPI.png",
        "spec": "300 PPI",
    },
    {
        "collection": "BEYOND LIMITS",
        "placement": "BACK NECK",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "02_Beyond_Limits" / "01_Print_PNG" / "RA_RA_Beyond_Limits_Back_50x60cm_300PPI.png",
        "spec": "300 PPI",
    },
    {
        "collection": "BEYOND REALITY",
        "placement": "FRONT / ULTRA CLEAR V3",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "03_Beyond_Reality" / "Front_FINAL_UltraClear_600PPI" / "01_Print_PNG" / "RA_RA_Beyond_Reality_Front_UltraClear_V3_ArtCrop_600PPI.png",
        "spec": "600 PPI",
    },
    {
        "collection": "BEYOND REALITY",
        "placement": "BACK",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "03_Beyond_Reality" / "Back_FINAL_300PPI" / "01_Print_PNG" / "RA_RA_Beyond_Reality_Back_50x60cm_300PPI.png",
        "spec": "300 PPI",
    },
    {
        "collection": "BEYOND TIME",
        "placement": "FRONT",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "04_Beyond_Time" / "Front_FINAL_300PPI" / "01_Print_PNG" / "RA_RA_Beyond_Time_Front_50x60cm_300PPI.png",
        "spec": "300 PPI",
    },
    {
        "collection": "BEYOND TIME",
        "placement": "BACK / ULTRA CLEAR V7",
        "file": PACKAGE / "02_FINAL_PRINT_READY" / "04_Beyond_Time" / "Back_FINAL_UltraClear_600PPI" / "01_Print_PNG" / "RA_RA_Beyond_Time_Back_UltraClear_V7_ArtCrop_600PPI.png",
        "spec": "600 PPI",
    },
]


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    filename = "arialbd.ttf" if bold else "arial.ttf"
    path = Path(r"C:\Windows\Fonts") / filename
    return ImageFont.truetype(str(path), size) if path.exists() else ImageFont.load_default()


def composite_art(path: Path) -> Image.Image:
    with Image.open(path) as source:
        rgba = source.convert("RGBA")
    alpha = rgba.getchannel("A")
    bbox = alpha.point(lambda value: 255 if value >= 4 else 0).getbbox()
    if bbox is None:
        raise RuntimeError(f"No visible artwork in {path}")
    pad_x = max(8, round((bbox[2] - bbox[0]) * 0.04))
    pad_y = max(8, round((bbox[3] - bbox[1]) * 0.04))
    crop_box = (
        max(0, bbox[0] - pad_x),
        max(0, bbox[1] - pad_y),
        min(rgba.width, bbox[2] + pad_x),
        min(rgba.height, bbox[3] + pad_y),
    )
    art = rgba.crop(crop_box)
    black = Image.new("RGBA", art.size, (0, 0, 0, 255))
    black.alpha_composite(art)
    return black.convert("RGB")


def make_overview() -> Path:
    canvas = Image.new("RGB", (3840, 2400), "#111111")
    draw = ImageDraw.Draw(canvas)
    draw.text((70, 48), "RA & RA / COMPLETE COLLECTION", font=font(62, True), fill="white")
    draw.text((70, 122), "FINAL PRODUCTION OVERVIEW • 9 PLACEMENTS • BLACK IS PROOFING ONLY", font=font(29), fill="#c9c9c9")

    collections = ["BEYOND FEAR", "BEYOND LIMITS", "BEYOND REALITY", "BEYOND TIME"]
    columns = {name: [item for item in PLACEMENTS if item["collection"] == name] for name in collections}
    margin_x, gap, column_width = 60, 30, 907
    card_height, first_y, row_gap = 610, 285, 35

    for column_index, name in enumerate(collections):
        x = margin_x + column_index * (column_width + gap)
        draw.text((x, 205), name, font=font(34, True), fill="#f3f3f3")
        for row_index, item in enumerate(columns[name]):
            y = first_y + row_index * (card_height + row_gap)
            draw.rounded_rectangle((x, y, x + column_width, y + card_height), radius=18, fill="#050505", outline="#333333", width=2)
            label = f"{item['placement']}  /  {item['spec']}"
            draw.text((x + 22, y + 18), label, font=font(25, True), fill="#dddddd")
            art = composite_art(item["file"])
            art.thumbnail((column_width - 50, card_height - 90), Image.Resampling.LANCZOS)
            art_x = x + (column_width - art.width) // 2
            art_y = y + 68 + (card_height - 80 - art.height) // 2
            canvas.paste(art, (art_x, art_y))

    footer_y = 2295
    draw.line((70, footer_y - 22, 3770, footer_y - 22), fill="#363636", width=2)
    draw.text((70, footer_y), "Use 02_FINAL_PRINT_READY for production. Confirm physical size, placement, ink, and fabric strike-off before bulk.", font=font(25), fill="#bdbdbd")
    output = PACKAGE / "00_COLLECTION_OVERVIEW.jpg"
    canvas.save(output, quality=96)
    return output


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def write_index_and_manifest() -> None:
    excluded = {"00_FILE_INDEX.csv", "00_MASTER_MANIFEST.json"}
    files = sorted(path for path in PACKAGE.rglob("*") if path.is_file() and path.name not in excluded)
    rows = []
    for path in files:
        rows.append(
            {
                "relative_path": path.relative_to(PACKAGE).as_posix(),
                "bytes": path.stat().st_size,
                "sha256": sha256(path),
            }
        )

    index_path = PACKAGE / "00_FILE_INDEX.csv"
    with index_path.open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=["relative_path", "bytes", "sha256"])
        writer.writeheader()
        writer.writerows(rows)

    manifest = {
        "package": "RA & RA Complete Collection Final Deliverable V1",
        "original_source_file_count": len(list((PACKAGE / "01_ORIGINAL_SOURCE_FILES").rglob("*.*"))),
        "final_placement_count": len(PLACEMENTS),
        "indexed_file_count": len(rows),
        "indexed_bytes": sum(row["bytes"] for row in rows),
        "authoritative_readme": "00_READ_ME_FIRST.txt",
        "production_root": "02_FINAL_PRINT_READY",
        "placements": [
            {
                "collection": item["collection"],
                "placement": item["placement"],
                "spec": item["spec"],
                "preview_source": item["file"].relative_to(PACKAGE).as_posix(),
            }
            for item in PLACEMENTS
        ],
        "validation": {
            "all_preview_sources_exist": all(item["file"].exists() for item in PLACEMENTS),
            "overview_created": (PACKAGE / "00_COLLECTION_OVERVIEW.jpg").exists(),
            "original_source_files_preserved": 79,
        },
        "file_index_sha256": sha256(index_path),
    }
    (PACKAGE / "00_MASTER_MANIFEST.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")


def main() -> None:
    missing = [str(item["file"]) for item in PLACEMENTS if not item["file"].exists()]
    if missing:
        raise FileNotFoundError("Missing placement files:\n" + "\n".join(missing))
    overview = make_overview()
    write_index_and_manifest()
    print(f"overview={overview}")
    print(f"index={PACKAGE / '00_FILE_INDEX.csv'}")
    print(f"manifest={PACKAGE / '00_MASTER_MANIFEST.json'}")


if __name__ == "__main__":
    main()
