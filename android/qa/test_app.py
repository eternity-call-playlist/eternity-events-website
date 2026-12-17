"""Check the actual customer preview in a clean Android emulator. No outbound actions."""
import os
import re
import struct
import subprocess
import time
from pathlib import Path
from xml.etree import ElementTree

PACKAGE = 'in.eternityevents.booths.preview'
COMPONENT = PACKAGE + '/in.eternityevents.booths.MainActivity'
SERIAL = os.environ['ANDROID_SERIAL']
SHOTS = Path('shots')
ALLOWED_TAPS = {'Instant Photo Booth', 'Plan this booth', 'Review WhatsApp message',
                'Services', 'Search services', 'Magnet Photo Booth', '＋ Save', 'Saved', 'Explore', 'తెలుగు', 'English', 'Request a demo', 'Hyderabad  ▾', 'Navi Mumbai'}


def adb(*args, timeout=20):
    return subprocess.check_output(['adb', '-s', SERIAL, *args], timeout=timeout)


def dump():
    # Never use the XML from a previous screen when an accessibility dump fails.
    data = adb('shell', 'rm -f /sdcard/ee-ui.xml; '
               'uiautomator dump /sdcard/ee-ui.xml >/dev/null && cat /sdcard/ee-ui.xml',
               timeout=15)
    start = data.find(b'<hierarchy')
    end = data.rfind(b'</hierarchy>')
    if start < 0 or end < start:
        raise ValueError('Missing accessibility tree')
    tree = ElementTree.fromstring(data[start:end + len(b'</hierarchy>')])
    return [n.attrib for n in tree.iter('node') if n.get('package') == PACKAGE]


def labels(n):
    return {n.get(key, '') for key in ('text', 'content-desc', 'hint')}


def matches(n, name):
    values = labels(n)
    return (name in values or
            (n.get('class') == 'android.widget.Button' and name.upper() in values))


def centre(node):
    bounds = [int(v) for v in re.findall(r'-?\d+', node.get('bounds', ''))]
    if len(bounds) != 4:
        return None
    l, t, r, b = bounds
    if not (0 <= l < r <= 1080 and 0 <= t < b <= 1920):
        return None
    return str((l + r) // 2), str((t + b) // 2)


def find(name, scroll=False, timeout=32):
    deadline = time.monotonic() + timeout
    nodes, attempts = [], 0
    while time.monotonic() < deadline:
        try:
            nodes = dump()
        except (ValueError, ElementTree.ParseError, subprocess.SubprocessError) as e:
            print('Waiting for Android accessibility UI', type(e).__name__)
            time.sleep(0.5)
            continue
        for node in nodes:
            if matches(node, name) and centre(node):
                print('Visible:', name)
                return node
        if scroll and attempts < 4 and any(n.get('scrollable') == 'true' for n in nodes):
            adb('shell', 'input', 'swipe', '412', '1280', '412', '550', '450')
            attempts += 1
        time.sleep(0.45)
    seen = [(n.get('text') or n.get('content-desc') or '')[:65] for n in nodes]
    raise AssertionError(f'{name!r} not visible in preview. Current labels {seen[:38]!r}')


def tap(name, node=None):
    if name not in ALLOWED_TAPS:
        raise ValueError(f'Unexpected action {name}')
    node = node or find(name, scroll=True)
    if node['package'] != PACKAGE or not matches(node, name) or node.get('enabled') != 'true':
        raise AssertionError(f'Invalid tap target for {name}')
    adb('shell', 'input', 'tap', *centre(node))
    time.sleep(0.45)


def screenshot(name):
    png = adb('exec-out', 'screencap', '-p')
    if not png.startswith(b'\x89PNG\r\n\x1a\n') or struct.unpack('>II', png[16:24]) != (1080, 1920):
        raise AssertionError('Unexpected screenshot format or screen size')
    (SHOTS / (name + '.png')).write_bytes(png)
    print('Captured', name)


def main():
    SHOTS.mkdir(exist_ok=True)
    print(adb('shell', 'am', 'start', '-W', '-S', '-n', COMPONENT, timeout=45).decode())
    booth = find('Instant Photo Booth', scroll=True, timeout=45)
    screenshot('01-home')
    tap('Instant Photo Booth', booth)
    find('Request a demo', scroll=True)
    screenshot('02-detail')
    tap('Plan this booth')
    review = find('Review WhatsApp message', scroll=True)
    screenshot('03-enquiry')
    tap('Review WhatsApp message', review)
    find('Open WhatsApp', scroll=True)
    screenshot('04-review')
    # The last button hands off to another app. Never tap it in smoke tests.
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    time.sleep(0.5)
    tap('Services')
    search = find('Search services')
    tap('Search services', search)
    adb('shell', 'input', 'text', 'magnet')
    time.sleep(0.5)
    find('magnet')
    find('Magnet Photo Booth')
    screenshot('05-services')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    time.sleep(0.5)
    tap('Magnet Photo Booth')
    tap('＋ Save')
    tap('Request a demo')
    find('Open WhatsApp')
    assert any('demo video' in row.get('text','') and 'EE-211' in row.get('text','') for row in dump())
    adb('shell','input','keyevent','KEYCODE_BACK')
    time.sleep(0.45)
    tap('Saved')
    find('Magnet Photo Booth')
    screenshot('06-saved')
    tap('Explore')
    tap('Hyderabad  ▾')
    tap('Navi Mumbai')
    find('Navi Mumbai  ▾')
    tap('తెలుగు')
    find('English')
    find('మీ బూత్ ఎంచుకోండి')
    screenshot('07-telugu')
    print('PASS: home, detail, quote and demo previews, catalogue search, saved services, city and Telugu')



if __name__ == '__main__':
    main()
