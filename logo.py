"""
Food Logo Image Downloader
--------------------------
Downloads 40 food images from the internet as colored emoji-style PNG icons.
Sources used (in order of priority):
  1. Twemoji via cdnjs (reliable, no API key needed)
  2. OpenMoji SVG (fallback)

Usage:
    python download_food_logos.py

Requirements:
    pip install requests

Optional (for SVG → PNG conversion):
    pip install cairosvg

Images will be saved to a 'food_logos/' folder in the current directory.
"""

import os
import time
import urllib.request
import urllib.error

# ── Config ─────────────────────────────────────────────────────────────────────
OUTPUT_FOLDER    = "food_logos"
REQUEST_DELAY    = 0.4   # seconds between requests
REQUEST_TIMEOUT  = 12

HEADERS = {"User-Agent": "FoodLogoDownloader/1.0 (educational project)"}

# ── Emoji Unicode codepoints for each food item ────────────────────────────────
# Format: "output_filename": "unicode-hex"  (lowercase, hyphen-separated for ZWJ)
EMOJI_MAP = {
    "almonds.png":       "1f95c",   # 🥜 peanuts/nuts
    "banana.png":        "1f34c",   # 🍌
    "bread.png":         "1f35e",   # 🍞
    "burger.png":        "1f354",   # 🍔
    "butter.png":        "1f9c8",   # 🧈
    "buttercookies.png": "1f36a",   # 🍪
    "cake.png":          "1f370",   # 🍰
    "candy.png":         "1f36c",   # 🍬
    "candyfloss.png":    "1f36d",   # 🍭 lollipop / cotton candy
    "carrots.png":       "1f955",   # 🥕
    "cheese.png":        "1f9c0",   # 🧀
    "chips.png":         "1f35f",   # 🍟 fries/chips
    "chocolate.png":     "1f36b",   # 🍫
    "cookies.png":       "1f36a",   # 🍪
    "crisps.png":        "1f35f",   # 🍟
    "friedchicken.png":  "1f357",   # 🍗
    "friedfish.png":     "1f41f",   # 🐟
    "fries.png":         "1f35f",   # 🍟
    "icecream.png":      "1f368",   # 🍨
    "instantnoodles.png":"1f35c",   # 🍜
    "lollipop.png":      "1f36d",   # 🍭
    "milk.png":          "1f95b",   # 🥛
    "noodles.png":       "1f35c",   # 🍜
    "oats.png":          "1fad5",   # 🫕 (bowl) — oats
    "orange.png":        "1f34a",   # 🍊
    "pizza.png":         "1f355",   # 🍕
    "popcorn.png":       "1f37f",   # 🍿
    "pumpkinseeds.png":  "1f383",   # 🎃
    "rice.png":          "1f35a",   # 🍚
    "samosa.png":        "1f9c6",   # 🧆 falafel (closest to samosa)
    "soda.png":          "1f964",   # 🥤
    "softdrink.png":     "1f964",   # 🥤
    "softdrink2.png":    "1f9c3",   # 🧃 juice box
    "spinach.png":       "1f966",   # 🥦 broccoli (green veg)
    "sugar.png":         "1f9c2",   # 🧂 salt shaker (closest)
    "sweets.png":        "1f36c",   # 🍬
    "walnuts.png":       "1f95c",   # 🥜
    "wheatbread.png":    "1f35e",   # 🍞
    "whitebread.png":    "1f35e",   # 🍞
    "whiterice.png":     "1f35a",   # 🍚
}

# ── URL builders ───────────────────────────────────────────────────────────────
def twemoji_url(code: str) -> str:
    """cdnjs-hosted Twemoji 72x72 PNG"""
    return f"https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/{code}.png"

def twemoji_jsdelivr_url(code: str) -> str:
    """jsDelivr-hosted Twemoji 72x72 PNG"""
    return f"https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/{code}.png"

def openmoji_url(code: str) -> str:
    """OpenMoji color SVG (fallback)"""
    upper = code.upper()
    return f"https://openmoji.org/data/color/svg/{upper}.svg"

# ── Download helper ────────────────────────────────────────────────────────────
def fetch(url: str, dest: str) -> bool:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as r:
            if r.status == 200:
                with open(dest, "wb") as f:
                    f.write(r.read())
                return True
    except Exception:
        pass
    return False

def svg_to_png(svg_path: str, png_path: str) -> bool:
    """Convert SVG to PNG using cairosvg if available, else keep as-is."""
    try:
        import cairosvg
        cairosvg.svg2png(url=svg_path, write_to=png_path,
                         output_width=256, output_height=256)
        os.remove(svg_path)
        return True
    except ImportError:
        # Rename — many image viewers/apps accept PNG-named SVGs
        os.rename(svg_path, png_path)
        print("     (note: cairosvg not found — saved as SVG data with .png extension)")
        return True
    except Exception as e:
        print(f"     SVG conversion failed: {e}")
        return False

# ── Main ───────────────────────────────────────────────────────────────────────
def main():
    os.makedirs(OUTPUT_FOLDER, exist_ok=True)
    print(f"📁 Output folder : {os.path.abspath(OUTPUT_FOLDER)}")
    print(f"🖼️  Total images  : {len(EMOJI_MAP)}\n")

    ok, failed = 0, []

    for filename, code in EMOJI_MAP.items():
        dest = os.path.join(OUTPUT_FOLDER, filename)

        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            print(f"  ⏭️  Already exists : {filename}")
            ok += 1
            continue

        downloaded = False

        # 1️⃣  Twemoji via cdnjs
        if fetch(twemoji_url(code), dest):
            print(f"  ✅ {filename:25s}  (twemoji/cdnjs)")
            downloaded = True

        # 2️⃣  Twemoji via jsDelivr
        if not downloaded and fetch(twemoji_jsdelivr_url(code), dest):
            print(f"  ✅ {filename:25s}  (twemoji/jsdelivr)")
            downloaded = True

        # 3️⃣  OpenMoji SVG → PNG
        if not downloaded:
            tmp_svg = dest.replace(".png", "_tmp.svg")
            if fetch(openmoji_url(code), tmp_svg):
                if svg_to_png(tmp_svg, dest):
                    print(f"  ✅ {filename:25s}  (openmoji svg)")
                    downloaded = True

        if downloaded:
            ok += 1
        else:
            print(f"  ❌ FAILED          : {filename}")
            failed.append(filename)

        time.sleep(REQUEST_DELAY)

    # ── Summary ───────────────────────────────────────────────────────────────
    print(f"\n{'─'*50}")
    print(f"  ✅  Downloaded : {ok} / {len(EMOJI_MAP)}")
    print(f"  ❌  Failed     : {len(failed)}")
    if failed:
        print("\n  Failed files:")
        for f in failed:
            print(f"    • {f}")
    print(f"\n  📁  Saved to   : {os.path.abspath(OUTPUT_FOLDER)}/")

if __name__ == "__main__":
    main()