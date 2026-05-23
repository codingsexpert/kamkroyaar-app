#!/usr/bin/env python3

import io
import math
import shutil
import sys
from pathlib import Path

import fitz
from PIL import Image


def clamp(value: float, minimum: float, maximum: float) -> float:
    return min(maximum, max(minimum, value))


def encode_jpeg(image: Image.Image, quality: int) -> bytes:
    output = io.BytesIO()
    image.save(output, format="JPEG", quality=quality, optimize=True)
    return output.getvalue()


def build_pdf(images: list[Image.Image], jpeg_quality: int, page_sizes: list[tuple[float, float]]) -> bytes:
    pdf = fitz.open()

    for image, (page_width, page_height) in zip(images, page_sizes):
        jpeg_bytes = encode_jpeg(image, jpeg_quality)
        page = pdf.new_page(width=page_width, height=page_height)
        page.insert_image(page.rect, stream=jpeg_bytes, keep_proportion=False)

    result = pdf.tobytes(deflate=True, garbage=3)
    pdf.close()
    return result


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

    source = fitz.open(input_path)
    size_ratio = clamp(target_bytes / input_path.stat().st_size, 0.08, 1.0)
    base_scale = clamp(math.sqrt(size_ratio) * 1.08, 0.45, 1.0)
    scale_candidates = [
        1.0,
        round(clamp(base_scale * 1.2, 0.5, 1.0), 2),
        round(base_scale, 2),
        round(clamp(base_scale * 0.9, 0.42, 1.0), 2),
        round(clamp(base_scale * 0.8, 0.38, 1.0), 2),
        0.5,
        0.4,
        0.28,
        0.22,
        0.16,
    ]
    scale_candidates = list(dict.fromkeys(scale_candidates))

    best_under_pdf_bytes: bytes | None = None
    best_under_size = 0
    best_over_pdf_bytes: bytes | None = None
    best_over_size = input_path.stat().st_size
    page_sizes = [(page.rect.width, page.rect.height) for page in source]

    for scale in scale_candidates:
        rendered_images: list[Image.Image] = []

        for page in source:
            pixmap = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
            image = Image.frombytes("RGB", [pixmap.width, pixmap.height], pixmap.samples)
            rendered_images.append(image)

        low_quality = 6
        high_quality = 96

        while low_quality <= high_quality:
            quality = (low_quality + high_quality) // 2
            pdf_bytes = build_pdf(rendered_images, quality, page_sizes)
            pdf_size = len(pdf_bytes)

            if pdf_size <= target_bytes:
                if pdf_size > best_under_size:
                    best_under_pdf_bytes = pdf_bytes
                    best_under_size = pdf_size
                low_quality = quality + 1
            elif pdf_size < best_over_size:
                best_over_pdf_bytes = pdf_bytes
                best_over_size = pdf_size
                high_quality = quality - 1
            else:
                high_quality = quality - 1

            if pdf_size <= target_bytes and pdf_size >= target_bytes * 0.99:
                output_path.write_bytes(pdf_bytes)
                source.close()
                return 0

    if best_under_pdf_bytes is not None:
        source.close()
        output_path.write_bytes(best_under_pdf_bytes)
        return 0

    emergency_images: list[Image.Image] = []
    for page in source:
        pixmap = page.get_pixmap(matrix=fitz.Matrix(0.14, 0.14), alpha=False)
        emergency_images.append(Image.frombytes("RGB", [pixmap.width, pixmap.height], pixmap.samples))

    emergency_pdf = build_pdf(emergency_images, 6, page_sizes)
    if len(emergency_pdf) <= target_bytes:
        source.close()
        output_path.write_bytes(emergency_pdf)
        return 0

    source.close()

    if best_over_pdf_bytes is None:
        shutil.copyfile(input_path, output_path)
        return 0

    output_path.write_bytes(best_over_pdf_bytes)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
