# -*- coding: utf-8 -*-
"""生成 TabBar 图标（81x81 PNG），普通态灰色、选中态品牌紫。"""
from __future__ import annotations

import os
from pathlib import Path

from PIL import Image, ImageDraw

OUT = 81
SCALE = 4  # 先大图绘制再缩小，边缘更顺滑
W = H = OUT * SCALE

# 与 pages.json 中 tabBar 颜色一致
COLOR_NORMAL = (153, 153, 153, 255)
COLOR_ACTIVE = (79, 70, 229, 255)


def downscale(im: Image.Image) -> Image.Image:
    return im.resize((OUT, OUT), Image.Resampling.LANCZOS)


def save_pair(draw_fn, base_name: str, out_dir: Path) -> None:
    for color, suffix in ((COLOR_NORMAL, ""), (COLOR_ACTIVE, "-active")):
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw = ImageDraw.Draw(im)
        draw_fn(draw, color)
        path = out_dir / f"{base_name}{suffix}.png"
        downscale(im).save(path, "PNG")
        print("写入", path)


def draw_home(draw: ImageDraw.ImageDraw, color: tuple[int, int, int, int]) -> None:
    cx = W // 2
    m = 14 * SCALE
    roof_bottom = m + 20 * SCALE
    # 屋顶三角形
    draw.polygon(
        [(cx, m), (W - m, roof_bottom), (m, roof_bottom)],
        fill=color,
    )
    # 房身
    draw.rounded_rectangle(
        [m + 3 * SCALE, roof_bottom - 2 * SCALE, W - m - 3 * SCALE, H - m - 5 * SCALE],
        radius=5 * SCALE,
        fill=color,
    )
    # 门洞（略浅，形成层次）
    r, g, b, a = color
    door = (min(255, r + 40), min(255, g + 40), min(255, b + 50), 255)
    dw, dh = 10 * SCALE, 14 * SCALE
    draw.rounded_rectangle(
        [cx - dw // 2, H - m - 5 * SCALE - dh, cx + dw // 2, H - m - 5 * SCALE],
        radius=2 * SCALE,
        fill=door,
    )


def draw_record(draw: ImageDraw.ImageDraw, color: tuple[int, int, int, int]) -> None:
    m = 13 * SCALE
    # 剪贴板外框
    draw.rounded_rectangle([m, m + 8 * SCALE, W - m, H - m - 4 * SCALE], radius=6 * SCALE, fill=color)
    # 顶部夹子
    clip_w, clip_h = 22 * SCALE, 10 * SCALE
    cx = W // 2
    draw.rounded_rectangle(
        [cx - clip_w // 2, m, cx + clip_w // 2, m + clip_h],
        radius=4 * SCALE,
        fill=color,
    )
    # 文本横线
    r, g, b, _ = color
    if r > 100:  # 选中：浅色线
        line = (255, 255, 255, 210)
    else:
        line = (210, 210, 210, 255)
    y0 = m + 22 * SCALE
    for i in range(3):
        yy = y0 + i * 9 * SCALE
        ww = (38 - i * 8) * SCALE
        draw.rounded_rectangle(
            [m + 8 * SCALE, yy, m + 8 * SCALE + ww, yy + 4 * SCALE],
            radius=2 * SCALE,
            fill=line,
        )


def draw_mine(draw: ImageDraw.ImageDraw, color: tuple[int, int, int, int]) -> None:
    cx = W // 2
    # 头部
    hr = 11 * SCALE
    draw.ellipse([cx - hr, 14 * SCALE - hr, cx + hr, 14 * SCALE + hr], fill=color)
    # 上半身（圆角梯形感：宽扁圆角矩形）
    draw.rounded_rectangle(
        [cx - 23 * SCALE, 30 * SCALE, cx + 23 * SCALE, H - 12 * SCALE],
        radius=14 * SCALE,
        fill=color,
    )


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    img_dir = root / "src" / "static" / "images"
    img_dir.mkdir(parents=True, exist_ok=True)

    save_pair(draw_home, "tab-home", img_dir)
    save_pair(draw_record, "tab-record", img_dir)
    save_pair(draw_mine, "tab-mine", img_dir)
    print("完成：6 个 TabBar 图标 ->", img_dir)


if __name__ == "__main__":
    main()
