"""Run in the directory containing the three sample exports after rendering."""
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile
from xml.etree import ElementTree as ET

from docx import Document


def normalize(s):
    return re.sub('[^a-z0-9]', '', s.lower())


def run(*args):
    return subprocess.check_output(args, text=True)


for name in ('research', 'ml', 'software'):
    expected = normalize(Path(name+'.txt').read_text())
    assert len(expected) > 500
    for directory in ('.', 'latex', 'rendered'):
        pdf = directory+'/'+name+'.pdf'
        assert re.search(r'Pages:\s+1\b', run('pdfinfo', pdf))
        if directory == '.':
            fonts = run('pdffonts', pdf).splitlines()[2:]
            assert fonts and all(re.search(r'yes\s+(yes|no)\s+yes\s+\d+', f) for f in fonts)
            links = run('pdfinfo', '-url', pdf)
            assert all(url in links for url in ('mailto:candidate@example.org','github.com/Musfiq53062','linkedin.com/in/'))
        extracted = normalize(run('pdftotext', pdf, '-'))
        assert extracted == expected, (pdf, len(extracted), len(expected))
    doc = Document(name+'.docx')
    with zipfile.ZipFile(name+'.docx') as z:
        root = ET.fromstring(z.read('word/document.xml'))
        assert normalize(''.join(t.text or '' for t in root.iterfind('.//{*}t'))) == expected
        assert root.find('.//{*}numPr') is not None
    assert not doc.tables and len(doc.sections) == 1
    assert any(p.style.name == 'Section heading' for p in doc.paragraphs)
    with tempfile.TemporaryDirectory() as tmp:
        doc.paragraphs[0].text = 'Editing test'
        doc.save(tmp+'/test.docx')
        assert Document(tmp+'/test.docx').paragraphs[0].text == 'Editing test'
    print(name, 'passed')
