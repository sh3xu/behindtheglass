"""Extract transparent scene layers from the reference photograph."""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(
    r"C:\Users\Developer\.cursor\projects\d-downloaded-projects-creative\assets\image-97736e17-407c-45a8-b959-8880f7767662.png"
)
OUT_DIR = ROOT / "public" / "scene"
SCALE = 4


def smoothstep(edge0: float, edge1: float, values: np.ndarray) -> np.ndarray:
    t = np.clip((values - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def darkness_alpha(luma: np.ndarray, low: float, high: float) -> np.ndarray:
    return smoothstep(high, low, luma) * 255.0


def region_mask(width: int, height: int, x0: float, x1: float, feather: float) -> np.ndarray:
    xs = np.arange(width, dtype=np.float32)
    left = x0 * width
    right = x1 * width
    fade = feather * width
    enter = smoothstep(left - fade, left + fade, xs)
    leave = 1.0 - smoothstep(right - fade, right + fade, xs)
    row = enter * leave
    return np.repeat(row[None, :], height, axis=0)


def vertical_fade(width: int, height: int, start: float, end: float) -> np.ndarray:
    ys = np.arange(height, dtype=np.float32)
    amount = 1.0 - smoothstep(start * height, end * height, ys)
    return np.repeat(amount[:, None], width, axis=1)


def extract_layer(
    source: Image.Image,
    x0: float,
    x1: float,
    fade_start: float,
    fade_end: float,
    alpha_low: float,
    alpha_high: float,
    feather: float,
    extra_masks: list[np.ndarray] | None = None,
) -> Image.Image:
    gray = np.asarray(ImageOps.grayscale(source), dtype=np.float32)
    height, width = gray.shape
    alpha = darkness_alpha(gray, alpha_low, alpha_high)
    alpha *= region_mask(width, height, x0, x1, feather)
    alpha *= vertical_fade(width, height, fade_start, fade_end)
    if extra_masks:
        for mask in extra_masks:
            alpha *= mask

    alpha_img = Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8), mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=SCALE * 0.55))

    color = Image.new("RGBA", (width, height), (16, 14, 16, 0))
    color.putalpha(alpha_img)
    return trim_transparent(color, padding=SCALE * 10)


def trim_transparent(image: Image.Image, padding: int) -> Image.Image:
    bbox = image.getbbox()
    if bbox is None:
        return image
    left = max(0, bbox[0] - padding)
    top = max(0, bbox[1] - padding)
    right = min(image.width, bbox[2] + padding)
    bottom = min(image.height, bbox[3] + padding)
    return image.crop((left, top, right, bottom))


def save_webp(image: Image.Image, path: Path) -> None:
    image.save(path, "WEBP", quality=92, method=6)


def save_preview(path: Path, preview_dir: Path) -> None:
    layer = Image.open(path).convert("RGBA")
    canvas = Image.new("RGBA", layer.size, (230, 230, 232, 255))
    canvas.alpha_composite(layer)
    canvas.convert("RGB").save(preview_dir / f"{path.stem}.png")
    print(path.name, layer.size)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    source = Image.open(SOURCE).convert("RGB")
    source = source.resize(
        (source.width * SCALE, source.height * SCALE),
        Image.Resampling.LANCZOS,
    )
    width, height = source.size

    body_keep = region_mask(width, height, 0.39, 0.62, 0.016)
    left_keep = region_mask(width, height, 0.00, 0.345, 0.02)
    right_keep = region_mask(width, height, 0.655, 1.00, 0.02)

    body = extract_layer(
        source,
        0.385,
        0.62,
        0.72,
        0.99,
        48,
        188,
        0.018,
        extra_masks=[1.0 - left_keep, 1.0 - right_keep],
    )
    hand_left = extract_layer(
        source,
        0.00,
        0.35,
        0.33,
        0.40,
        32,
        176,
        0.018,
        extra_masks=[1.0 - body_keep * 0.85],
    )
    hand_right = extract_layer(
        source,
        0.64,
        1.00,
        0.64,
        0.72,
        32,
        176,
        0.018,
        extra_masks=[1.0 - body_keep * 0.85],
    )

    save_webp(body, OUT_DIR / "body.webp")
    save_webp(hand_left, OUT_DIR / "hand-left.webp")
    save_webp(hand_right, OUT_DIR / "hand-right.webp")
    save_webp(
        hand_left.filter(ImageFilter.GaussianBlur(radius=SCALE * 2.8)),
        OUT_DIR / "hand-left-blur.webp",
    )
    save_webp(
        hand_right.filter(ImageFilter.GaussianBlur(radius=SCALE * 2.8)),
        OUT_DIR / "hand-right-blur.webp",
    )

    preview_dir = ROOT / "scripts" / "preview"
    preview_dir.mkdir(parents=True, exist_ok=True)
    for name in (
        "body.webp",
        "hand-left.webp",
        "hand-right.webp",
        "hand-left-blur.webp",
        "hand-right-blur.webp",
    ):
        save_preview(OUT_DIR / name, preview_dir)


if __name__ == "__main__":
    main()
