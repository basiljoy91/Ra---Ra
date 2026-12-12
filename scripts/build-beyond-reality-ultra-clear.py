from __future__ import annotations

import base64
import re
from pathlib import Path

from PIL import Image, ImageChops, ImageCms, ImageEnhance, ImageFilter, ImageOps


ROOT = Path(r"C:\VScode\ra&ta raw\New folder\Beyond Reality")
WORKSPACE = Path(r"C:\VScode\Ra---Ra")
OUT = WORKSPACE / "deliverables" / "Beyond Reality Ultra Clear"


def add_high_pass(base: Image.Image, reference: Image.Image, radius: float, amount: float) -> Image.Image:
    neutral = Image.new("L", base.size, 128)
    blurred = reference.filter(ImageFilter.GaussianBlur(radius))
    high_pass = ImageChops.subtract(reference, blurred, scale=1.0, offset=128)
    weighted = Image.blend(neutral, high_pass, amount)
    return ImageChops.add(base, weighted, scale=1.0, offset=-128)


def composite_on_black(image: Image.Image) -> Image.Image:
    rgba = image.convert("RGBA")
    black = Image.new("RGBA", rgba.size, (0, 0, 0, 255))
    black.alpha_composite(rgba)
    return ImageOps.grayscale(black)


def save_white_rgba(opacity: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    icc = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
    rgba = Image.new("RGBA", opacity.size, (255, 255, 255, 0))
    rgba.putalpha(opacity)
    rgba.save(path, icc_profile=icc, compress_level=3)
    rgba.close()


def build_opacity(source_path: Path, ai_path: Path) -> Image.Image:
    with Image.open(source_path) as image:
        source = image.convert("RGBA").getchannel("A")
    with Image.open(ai_path) as image:
        ai = composite_on_black(image).resize(source.size, Image.Resampling.LANCZOS)

    # The V2 source controls the eclipse phase, limb, summit glow, terminator,
    # and every transparent edge. The generated reference contributes only a
    # small amount of relief frequency inside the existing mask.
    enhanced = ImageEnhance.Contrast(source).enhance(1.02)
    enhanced = add_high_pass(enhanced, source, 18.0, 0.30)
    enhanced = add_high_pass(enhanced, source, 5.0, 0.24)
    enhanced = add_high_pass(enhanced, source, 1.4, 0.14)
    enhanced = add_high_pass(enhanced, ai, 11.0, 0.08)
    enhanced = add_high_pass(enhanced, ai, 2.5, 0.04)

    detail_weight = source.point(lambda value: max(0, min(255, (value - 4) * 9)))
    enhanced = Image.composite(enhanced, source, detail_weight)
    support = source.point(lambda value: 255 if value > 0 else 0)
    enhanced = ImageChops.multiply(enhanced, support)
    enhanced = enhanced.point(lambda value: round(246 * ((value / 255) ** 1.03)))
    return enhanced


def embed_texture(source_svg: Path, texture: Path, output_svg: Path) -> None:
    svg = source_svg.read_text(encoding="utf-8")
    data = base64.b64encode(texture.read_bytes()).decode("ascii")
    svg, count = re.subn(
        r"data:image/png;base64,[A-Za-z0-9+/=]+",
        f"data:image/png;base64,{data}",
        svg,
        count=1,
    )
    if count != 1:
        raise RuntimeError(f"Expected one embedded PNG, found {count}")
    svg = svg.replace("Beyond Reality Front V2", "Beyond Reality Front Ultra Clear V3", 1)
    output_svg.parent.mkdir(parents=True, exist_ok=True)
    output_svg.write_text(svg, encoding="utf-8")


def write_render_svg(master: Path, output: Path) -> None:
    svg = master.read_text(encoding="utf-8")
    svg, wc = re.subn(r'\bwidth="500mm"', 'width="11811"', svg, count=1)
    svg, hc = re.subn(r'\bheight="600mm"', 'height="14173"', svg, count=1)
    if wc != 1 or hc != 1:
        raise RuntimeError("Could not set SVG pixel-render dimensions")
    output.write_text(svg, encoding="utf-8")


def main() -> None:
    source_texture = ROOT / "03_Editable_Master" / "Front_Eclipse_Restored_Texture_V2.png"
    source_svg = ROOT / "03_Editable_Master" / "RA_RA_Beyond_Reality_Front_50x60cm_300PPI.svg"
    ai_reference = OUT / "AI_Eclipse_Texture_Reference_V3.png"
    editable = OUT / "03_Editable_Master"

    opacity = build_opacity(source_texture, ai_reference)
    source_size = editable / "Front_Eclipse_UltraClear_V3_SourceSize.png"
    save_white_rgba(opacity, source_size)

    target_width = 12000
    target_height = round(target_width * opacity.height / opacity.width)
    archival = opacity.resize((target_width, target_height), Image.Resampling.LANCZOS)
    archival = archival.filter(ImageFilter.UnsharpMask(radius=1.3, percent=55, threshold=2))
    archival_texture = editable / "Front_Eclipse_UltraClear_V3_12K.png"
    save_white_rgba(archival, archival_texture)

    master = editable / "RA_RA_Beyond_Reality_Front_UltraClear_V3_50x60cm.svg"
    embed_texture(source_svg, archival_texture, master)
    render = editable / "RA_RA_Beyond_Reality_Front_UltraClear_V3_Render_600PPI.svg"
    write_render_svg(master, render)

    print(f"source_size_texture={source_size}")
    print(f"archival_texture={archival_texture} size={archival.size}")
    print(f"svg_master={master}")
    print(f"render_svg={render}")


if __name__ == "__main__":
    main()
