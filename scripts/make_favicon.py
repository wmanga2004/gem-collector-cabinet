import os
from PIL import Image

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pub = os.path.join(root, "public")
src = Image.open(os.path.join(pub, "products", "logo-sq.jpg")).convert("RGB")

# Trim a little margin so the wreath fills more of a tiny tab icon.
m = 18
src = src.crop((m, m, src.width - m, src.height - m))

for name, size in (("favicon-32.png", 32), ("favicon-192.png", 192), ("apple-touch-icon.png", 180)):
    src.resize((size, size), Image.LANCZOS).save(os.path.join(pub, name), optimize=True)

src.save(os.path.join(pub, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
print("ok")
