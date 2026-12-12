from __future__ import annotations

import argparse
import base64
import io
import re
from pathlib import Path

from PIL import Image, ImageChops, ImageCms, ImageEnhance, ImageFilter, ImageOps


ROOT = Path(r"C:\VScode\ra&ta raw\New folder\Beyond Time")
WORKSPACE = Path(r"C:\VScode\Ra---Ra")
DEFAULT_OUT = WORKSPACE / "deliverables" / "Beyond Time Ultra Clear"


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


def make_enhanced_opacity(source_path: Path, ai_reference_path: Path) -> Image.Image:
    with Image.open(source_path) as source_image:
        source_alpha = source_image.convert("RGBA").getchannel("A")

    with Image.open(ai_reference_path) as ai_image:
        ai_gray = composite_on_black(ai_image)
        ai_gray = ai_gray.resize(source_alpha.size, Image.Resampling.LANCZOS)

    # The supplied source remains the structural authority. AI contributes only
    # restrained relief frequencies; it never supplies the final silhouette.
    enhanced = ImageEnhance.Contrast(source_alpha).enhance(1.025)
    enhanced = add_high_pass(enhanced, source_alpha, 22.0, 0.32)
    enhanced = add_high_pass(enhanced, source_alpha, 6.0, 0.26)
    enhanced = add_high_pass(enhanced, source_alpha, 1.6, 0.16)

    ai_tonal = ImageEnhance.Contrast(ai_gray).enhance(1.04)
    ai_tonal = Image.blend(source_alpha, ai_tonal, 0.07)
    enhanced = Image.blend(enhanced, ai_tonal, 0.08)
    enhanced = add_high_pass(enhanced, ai_gray, 13.0, 0.10)
    enhanced = add_high_pass(enhanced, ai_gray, 3.0, 0.06)

    # Protect the soft terminators and anti-aliased outer limbs. Near-transparent
    # source pixels stay source-faithful; enhancement increases only with opacity.
    detail_weight = source_alpha.point(lambda value: max(0, min(255, (value - 3) * 10)))
    enhanced = Image.composite(enhanced, source_alpha, detail_weight)
    source_support = source_alpha.point(lambda value: 255 if value > 0 else 0)
    enhanced = ImageChops.multiply(enhanced, source_support)
    # Keep the moon below pure vector white and roll highlights gently so crater
    # rims retain internal separation on black fabric instead of clipping.
    enhanced = enhanced.point(lambda value: round(246 * ((value / 255) ** 1.03)))
    return enhanced


def save_white_rgba(opacity: Image.Image, path: Path, dpi: tuple[int, int] | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    rgba = Image.new("RGBA", opacity.size, (255, 255, 255, 0))
    rgba.putalpha(opacity)
    icc = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
    kwargs: dict[str, object] = {"compress_level": 3, "icc_profile": icc}
    if dpi:
        kwargs["dpi"] = dpi
    rgba.save(path, **kwargs)
    rgba.close()


def embed_texture(source_svg: Path, texture_path: Path, output_svg: Path) -> None:
    svg = source_svg.read_text(encoding="utf-8")
    data = base64.b64encode(texture_path.read_bytes()).decode("ascii")
    replaced, count = re.subn(
        r"data:image/png;base64,[A-Za-z0-9+/=]+",
        f"data:image/png;base64,{data}",
        svg,
        count=1,
    )
    if count != 1:
        raise RuntimeError(f"Expected one embedded PNG in {source_svg}, found {count}")
    replaced = replaced.replace("Beyond Time Back V6", "Beyond Time Back Ultra Clear V7", 1)
    output_svg.parent.mkdir(parents=True, exist_ok=True)
    output_svg.write_text(replaced, encoding="utf-8")


def write_pixel_render_svg(master_svg: Path, output_svg: Path, width: int, height: int) -> None:
    svg = master_svg.read_text(encoding="utf-8")
    svg, width_count = re.subn(r'\bwidth="500mm"', f'width="{width}"', svg, count=1)
    svg, height_count = re.subn(r'\bheight="600mm"', f'height="{height}"', svg, count=1)
    if width_count != 1 or height_count != 1:
        raise RuntimeError("Could not replace the root SVG physical dimensions for pixel rendering")
    output_svg.write_text(svg, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the ultra-clear Beyond Time lunar texture and SVG master.")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--width", type=int, default=16000, help="Width of the archival combined lunar texture.")
    args = parser.parse_args()

    source_texture = ROOT / "03_Editable_Master" / "Moon_Surface_Source_Faithful_V6.png"
    source_svg = ROOT / "03_Editable_Master" / "RA_RA_Beyond_Time_Back_50x60cm_300PPI.svg"
    ai_reference = args.out / "AI_Lunar_Texture_Reference_V1.png"
    if not ai_reference.exists():
        raise FileNotFoundError(f"Missing generated lunar reference: {ai_reference}")

    editable_dir = args.out / "03_Editable_Master"
    opacity = make_enhanced_opacity(source_texture, ai_reference)

    source_size_path = editable_dir / "Moon_Surface_UltraClear_V7_SourceSize.png"
    save_white_rgba(opacity, source_size_path)

    target_height = round(args.width * opacity.height / opacity.width)
    archival_opacity = opacity.resize((args.width, target_height), Image.Resampling.LANCZOS)
    archival_opacity = archival_opacity.filter(ImageFilter.UnsharpMask(radius=1.4, percent=65, threshold=2))
    archival_texture = editable_dir / "Moon_Surface_UltraClear_V7_16K.png"
    save_white_rgba(archival_opacity, archival_texture)

    output_svg = editable_dir / "RA_RA_Beyond_Time_Back_UltraClear_V7_50x60cm.svg"
    embed_texture(source_svg, archival_texture, output_svg)
    render_svg = editable_dir / "RA_RA_Beyond_Time_Back_UltraClear_V7_Render_600PPI.svg"
    write_pixel_render_svg(output_svg, render_svg, 11811, 14173)

    print(f"source_size_texture={source_size_path}")
    print(f"archival_texture={archival_texture} size={archival_opacity.size}")
    print(f"svg_master={output_svg}")
    print(f"render_svg={render_svg}")


if __name__ == "__main__":
    main()
