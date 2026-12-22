# Contact sheets of the pictures screens.mjs makes: python3 sheets.py  ->  S1 (desktop), S2 (phone upright), S3 (phone sideways)
from PIL import Image
import os, tempfile
D = tempfile.gettempdir() + '/fire-season-tests/'; K = '0load 1title 2controls 3start 4play 5pause 6ship 7over'.split()
def sheet(n, w, h, c, o):
    if not os.path.exists(D + f'{n}-7over.png'): return
    W = Image.new('RGB', (c * (w + 8), -(-len(K) // c) * (h + 8)))
    for i, k in enumerate(K): W.paste(Image.open(D + f'{n}-{k}.png').convert('RGB').resize((w, h), Image.LANCZOS), ((i % c) * (w + 8), (i // c) * (h + 8)))
    W.save(D + o)
sheet('d', 990, 557, 2, 'S1.png'); sheet('p', 390, 844, 4, 'S2.png'); sheet('l', 844, 390, 2, 'S3.png')
