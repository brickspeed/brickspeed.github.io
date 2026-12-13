# "TOP COMMENT" opener for X: Born to Rocket Reels: the most-liked comment from the previous episode.
# pick(comments, owner) chooses it; card(user, text, likes) draws the RGBA card that reel scripts paste over a blurred frame.
import re
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
YEL, ORG = (255, 210, 30), (255, 106, 20)
BLOCK = re.compile(r'https?://|www\.|@\w+\.\w|\b\d{6,}\b', re.I)   # links, emails, long numbers: never shown

def pick(comments, owner='brickspeed_official', banned=()):
    """comments: [{text, like_count, timestamp, from:{username}}]. Most likes wins, ties -> earliest.
    Skips the owner's own comments, replies, links/contact details, and any text containing a banned word."""
    ok = []
    for c in comments:
        user = (c.get('from') or {}).get('username') or c.get('username') or ''
        txt = (c.get('text') or '').strip()
        if not txt or not user or user == owner or c.get('parent_id'): continue
        if BLOCK.search(txt) or any(b in txt.lower() for b in banned): continue
        ok.append((-(c.get('like_count') or 0), c.get('timestamp') or '', user, txt, c.get('like_count') or 0))
    if not ok: return None
    ok.sort(); _, _, user, txt, likes = ok[0]
    return {'user': user, 'text': txt, 'likes': likes}

def _wrap(d, text, f, width, max_lines):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width: cur = t; continue
        lines.append(cur); cur = w
        if len(lines) == max_lines: break
    else:
        if cur: lines.append(cur)
        return lines
    last = lines[-1]
    while d.textlength(last + '…', font=f) > width and ' ' in last: last = last.rsplit(' ', 1)[0]
    lines[-1] = last.rstrip(',;:') + '…'
    return lines

def heart(d, x, y, s, col):
    d.ellipse((x, y, x + s * .55, y + s * .55), fill=col); d.ellipse((x + s * .45, y, x + s, y + s * .55), fill=col)
    d.polygon([(x + s * .03, y + s * .38), (x + s * .97, y + s * .38), (x + s * .5, y + s * .95)], fill=col)

def card(user, text, likes, w=960):
    f_h, f_u, f_t = ImageFont.truetype(FONT, 58), ImageFont.truetype(FONT, 50), ImageFont.truetype(FONT, 54)
    tmp = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lines = _wrap(tmp, text.replace('\n', ' '), f_t, w - 100, 4)
    h = 150 + 80 + len(lines) * 72 + 110
    im = Image.new('RGBA', (w, h + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 46, fill=(255, 255, 255, 245), outline=(0, 0, 0, 255), width=8)
    d.polygon([(120, h - 8), (210, h - 8), (110, h + 38)], fill=(255, 255, 255, 245))              # speech-bubble tail
    d.line([(120, h - 4), (110, h + 38), (210, h - 4)], fill=(0, 0, 0, 255), width=8)
    d.rounded_rectangle((40, 36, 40 + d.textlength('TOP COMMENT', font=f_h) + 60, 128), 46, fill=ORG)
    d.text((70, 42), 'TOP COMMENT', font=f_h, fill=(255, 255, 255))
    d.text((50, 160), '@' + user, font=f_u, fill=(40, 90, 220))
    y = 240
    for ln in lines: d.text((50, y), ln, font=f_t, fill=(20, 22, 30)); y += 72
    heart(d, 50, y + 22, 56, (235, 40, 70)); d.text((122, y + 12), str(likes), font=f_u, fill=(20, 22, 30))
    return im

if __name__ == '__main__':
    import sys
    c = card(sys.argv[1], sys.argv[2], int(sys.argv[3])); c.save(sys.argv[4]); print(c.size)

def reply_card(text, w=900, who='brickspeed_official'):
    """Our reply bubble (dark, orange outline, tail on the right) shown under the top comment."""
    f_u, f_t = ImageFont.truetype(FONT, 44), ImageFont.truetype(FONT, 52)
    tmp = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lines = _wrap(tmp, text.replace("\n", " "), f_t, w - 90, 5)
    h = 110 + len(lines) * 68 + 40
    im = Image.new('RGBA', (w, h + 44), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 40, w - 1, h + 40 - 1), 42, fill=(24, 26, 38, 245), outline=ORG + (255,), width=7)
    d.polygon([(w - 230, 46), (w - 130, 46), (w - 110, 0)], fill=(24, 26, 38, 245))      # tail pointing up at the comment
    d.line([(w - 232, 43), (w - 110, 2), (w - 128, 43)], fill=ORG + (255,), width=7)
    d.text((42, 62), '@' + who + ' replied', font=f_u, fill=ORG + (255,))
    y = 132
    for ln in lines: d.text((42, y), ln, font=f_t, fill=(255, 255, 255, 255)); y += 68
    return im
