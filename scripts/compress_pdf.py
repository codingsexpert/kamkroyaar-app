#!/usr/bin/env python3

import io
import math
import shutil
import sys
import tempfile
from pathlib import Path

import fitz
from PIL import Image


def clamp(value: float, minimum: float, maximum: float) -> float:
    return min(maximum, max(minimum, value))


def encode_jpeg(image: Image.Image, quality: int) -> bytes:
    output = io.BytesIO()
    image.save(output, format="JPEG", quality=quality, optimize=True)
    return output.getvalue()


def render_pdf_to_file(
    source: fitz.Document,
    output_path: Path,
    scale: float,
    jpeg_quality: int,
    page_sizes: list[tuple[float, float]],
) -> int:
    pdf = fitz.open()

    for page_index, (page_width, page_height) in enumerate(page_sizes):
        page = source.load_page(page_index)
        pixmap = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
        image = Image.frombytes("RGB", [pixmap.width, pixmap.height], pixmap.samples)
        jpeg_bytes = encode_jpeg(image, jpeg_quality)
        image.close()
        pixmap = None

        page = pdf.new_page(width=page_width, height=page_height)
        page.insert_image(page.rect, stream=jpeg_bytes, keep_proportion=False)

    pdf.save(output_path, deflate=True, garbage=3)
    pdf.close()
    return output_path.stat().st_size


def copy_if_exists(source_path: Path | None, output_path: Path) -> bool:
    if source_path is None or not source_path.exists():
        return False

    shutil.copyfile(source_path, output_path)
    return True


def build_fast_candidates(size_ratio: float) -> list[tuple[float, int]]:
    base_scale = clamp(math.sqrt(size_ratio) * 0.82, 0.16, 0.48)
    base_quality = round(clamp(58 * math.sqrt(size_ratio) + 8, 14, 52))
    candidates = [
        (base_scale, base_quality),
        (base_scale * 0.62, max(8, base_quality - 18)),
    ]

    deduped: list[tuple[float, int]] = []
    seen: set[tuple[float, int]] = set()
    for scale, quality in candidates:
        normalized = (round(clamp(scale, 0.08, 1.0), 2), int(clamp(quality, 3, 88)))
        if normalized not in seen:
            deduped.append(normalized)
            seen.add(normalized)

    return deduped


def main() -> int:
    if len(sys.argv) != 4:
        print("usage: compress_pdf.py <input> <output> <target_bytes>", file=sys.stderr)
        return 1

    input_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    target_bytes = int(sys.argv[3])

    if input_path.stat().st_size <= target_bytes:
        shutil.copyfile(input_path, output_path)
        return 0

    try:
        source = fitz.open(input_path)
    except Exception as exc:
        print(f"Unable to open PDF: {exc}", file=sys.stderr)
        return 2

    size_ratio = clamp(target_bytes / input_path.stat().st_size, 0.08, 1.0)
    candidates = build_fast_candidates(size_ratio)

    temp_dir = Path(tempfile.mkdtemp(prefix="pixlexpert-pdf-"))
    best_under_path: Path | None = None
    best_under_size = 0
    best_over_path: Path | None = None
    best_over_size = input_path.stat().st_size
    page_sizes = [(page.rect.width, page.rect.height) for page in source]

    try:
        for scale, quality in candidates:
            attempt_path = temp_dir / f"attempt-s{scale}-q{quality}.pdf"

            try:
                pdf_size = render_pdf_to_file(source, attempt_path, scale, quality, page_sizes)
            except Exception as exc:
                print(f"Render failed at scale={scale}, quality={quality}: {exc}", file=sys.stderr)
                attempt_path.unlink(missing_ok=True)
                continue

            if pdf_size <= target_bytes:
                if pdf_size > best_under_size:
                    if best_under_path and best_under_path != attempt_path:
                        best_under_path.unlink(missing_ok=True)
                    best_under_path = attempt_path
                    best_under_size = pdf_size
                else:
                    attempt_path.unlink(missing_ok=True)

                if pdf_size >= target_bytes * 0.94:
                    shutil.copyfile(attempt_path, output_path)
                    source.close()
                    shutil.rmtree(temp_dir, ignore_errors=True)
                    return 0
            elif pdf_size < best_over_size:
                if best_over_path and best_over_path != attempt_path:
                    best_over_path.unlink(missing_ok=True)
                best_over_path = attempt_path
                best_over_size = pdf_size
            else:
                attempt_path.unlink(missing_ok=True)

        if copy_if_exists(best_under_path, output_path):
            source.close()
            shutil.rmtree(temp_dir, ignore_errors=True)
            return 0

        emergency_path = temp_dir / "emergency.pdf"
        emergency_size = render_pdf_to_file(source, emergency_path, 0.06, 3, page_sizes)
        if emergency_size <= target_bytes:
            shutil.copyfile(emergency_path, output_path)
            source.close()
            shutil.rmtree(temp_dir, ignore_errors=True)
            return 0

    except Exception as exc:
        source.close()
        shutil.rmtree(temp_dir, ignore_errors=True)
        print(f"PDF compression failed: {exc}", file=sys.stderr)
        return 3

    source.close()

    if not copy_if_exists(best_over_path, output_path):
        shutil.rmtree(temp_dir, ignore_errors=True)
        print("PDF could not be reduced enough for the selected target.", file=sys.stderr)
        return 4

    shutil.rmtree(temp_dir, ignore_errors=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
