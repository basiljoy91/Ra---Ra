from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageCms


EXPECTED_SIZE = (6000, 7200)
EXPECTED_DPI = (300, 300)


def main() -> None:
    output_dir = Path(sys.argv[1])
    srgb_profile = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()

    for png_path in sorted(output_dir.glob("*.png")):
        temporary_path = png_path.with_suffix(".tagged.png")
        with Image.open(png_path) as image:
            if image.size != EXPECTED_SIZE:
                raise ValueError(f"{png_path.name}: expected {EXPECTED_SIZE}, got {image.size}")
            if image.mode != "RGBA":
                image = image.convert("RGBA")
            image.save(
                temporary_path,
                format="PNG",
                dpi=EXPECTED_DPI,
                icc_profile=srgb_profile,
                compress_level=6,
            )
        temporary_path.replace(png_path)


if __name__ == "__main__":
    main()
