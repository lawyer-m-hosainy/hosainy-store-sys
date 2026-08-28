"""Core image-processing logic for the Bulk Background Remover tool.

Kept free of any GUI dependency so it can run headless (CLI) or be driven
by the Tkinter app in app.py. Background removal runs fully offline via
the rembg/onnxruntime models (downloaded once on first use).
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Callable, Optional

from PIL import Image

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


@dataclass
class ProcessResult:
    total: int
    succeeded: int
    failed: list[tuple[str, str]]  # (filename, error message)


def list_images(input_dir: str) -> list[str]:
    names = []
    for name in sorted(os.listdir(input_dir)):
        ext = os.path.splitext(name)[1].lower()
        if ext in SUPPORTED_EXTENSIONS:
            names.append(name)
    return names


def _get_session():
    # Imported lazily: importing rembg triggers heavier deps (onnxruntime)
    # and, on first-ever use, downloads the ~170MB u2net model.
    from rembg import new_session

    return new_session("u2net")


def process_one(
    input_path: str,
    output_path: str,
    session,
    background_color: Optional[tuple[int, int, int]] = None,
) -> None:
    """Remove the background of a single image and save the result.

    If background_color is None, the result is saved as a transparent PNG.
    Otherwise the cutout is composited onto a solid color and saved as JPG.
    """
    from rembg import remove

    with open(input_path, "rb") as f:
        input_bytes = f.read()

    output_bytes = remove(input_bytes, session=session)

    cutout = Image.open(__import__("io").BytesIO(output_bytes)).convert("RGBA")

    if background_color is None:
        cutout.save(output_path, "PNG")
    else:
        solid = Image.new("RGBA", cutout.size, background_color + (255,))
        solid.alpha_composite(cutout)
        solid.convert("RGB").save(output_path, "JPEG", quality=95)


def process_folder(
    input_dir: str,
    output_dir: str,
    background_color: Optional[tuple[int, int, int]] = None,
    progress_callback: Optional[Callable[[int, int, str], None]] = None,
) -> ProcessResult:
    """Process every supported image in input_dir, writing results to output_dir.

    progress_callback(done_count, total_count, current_filename) is called
    after each file (success or failure) so a UI can update a progress bar.
    """
    os.makedirs(output_dir, exist_ok=True)
    names = list_images(input_dir)
    total = len(names)
    failed: list[tuple[str, str]] = []
    succeeded = 0

    if total == 0:
        return ProcessResult(total=0, succeeded=0, failed=[])

    session = _get_session()

    for i, name in enumerate(names, start=1):
        in_path = os.path.join(input_dir, name)
        base = os.path.splitext(name)[0]
        ext = "jpg" if background_color is not None else "png"
        out_path = os.path.join(output_dir, f"{base}_no_bg.{ext}")
        try:
            process_one(in_path, out_path, session, background_color)
            succeeded += 1
        except Exception as exc:  # noqa: BLE001 - report and keep going
            failed.append((name, str(exc)))
        if progress_callback is not None:
            progress_callback(i, total, name)

    return ProcessResult(total=total, succeeded=succeeded, failed=failed)
