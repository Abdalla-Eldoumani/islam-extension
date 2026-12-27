"""Cuts the popup's fonts out of the released ones and writes them into both builds.

    pip install fonttools brotli
    python scripts/cut-fonts.py <folder>

The folder holds Amiri-Regular.ttf and AmiriQuran.ttf from version 1.002 of
github.com/aliftype/amiri, and GentiumBookPlus-Regular.ttf and
GentiumBookPlus-Italic.ttf, version 6.101, from github.com/google/fonts.
"""

import sys
from pathlib import Path

from fontTools.subset import Options, Subsetter, parse_unicodes
from fontTools.ttLib import TTFont

RELEASED = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent

ARABIC = (
    '0020-0022,0028-002A,002C-002F,003A-003B,003F,005B-005D,007B,007D,00A0,00AB,00BB,0600-0604,0606-06FF,'
    '200C-200F,2010-2011,2013,2026,204F,2E41,FDF0-FDFD'
)
ARABIC_FEATURES = 'ccmp,dnom,fina,init,locl,medi,numr,pnum,rlig,curs,kern,mark,mkmk'
LATIN = (
    '0020-007E,00A0-017F,02B9-02BF,0300-0304,0306-0308,0323,0331,1E0C-1E0F,1E24-1E25,1E2A-1E2B,1E62-1E63,'
    '1E6C-1E6F,1E92-1E93,1E96,2009,2010-2015,2018-201E,2022,2026,202F,2032-2033,2039-203A,2060,2070,'
    '2074-2079,2212,2248'
)
LATIN_FEATURES = 'ccmp,kern,liga,locl,mark,mkmk'


def released(name):
    # Keeps the date in the file, so the same fonts give the same bytes.
    return TTFont(RELEASED / name, recalcTimestamp=False)


def cut(name, characters, features, name_ids):
    font = released(name)
    subsetter = Subsetter(Options(layout_features=features.split(','), name_IDs=name_ids))
    subsetter.populate(unicodes=parse_unicodes(characters))
    subsetter.subset(font)
    return font


def write(font, name):
    font.flavor = 'woff2'
    for build in ('chrome', 'firefox'):
        font.save(ROOT / build / 'assets' / 'fonts' / f'{name}.woff2')


def rename(font, style):
    """The licence keeps the names Gentium and SIL for the whole font."""
    family = 'Companion Serif'
    names = {
        1: family,
        2: style,
        3: f'{family} {style}, cut from Gentium Book Plus 6.101',
        4: f'{family} {style}',
        6: f'CompanionSerif-{style}',
        16: family,
        17: style,
    }
    for name_id in [*names, *range(18, 23), 25]:
        font['name'].removeNames(nameID=name_id)
    for name_id, text in names.items():
        font['name'].setName(text, name_id, 3, 1, 0x409)


write(cut('Amiri-Regular.ttf', ARABIC, ARABIC_FEATURES, [0, 1, 2, 3, 4, 5, 6]), 'amiri-400')

quran = released('AmiriQuran.ttf')
# The small circle marks a letter that isn't read in a mushaf, so the sukoon
# gets the glyph of U+06E1.
for table in quran['cmap'].tables:
    table.cmap[0x0652] = table.cmap[0x06E1]
write(quran, 'amiri-quran-400')

for style, file in (('Regular', 'companion-serif-400'), ('Italic', 'companion-serif-400-italic')):
    serif = cut(f'GentiumBookPlus-{style}.ttf', LATIN, LATIN_FEATURES, ['*'])
    rename(serif, style)
    write(serif, file)
