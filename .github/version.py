import re,hashlib,pathlib
for p in pathlib.Path('.').glob('*.html'):
 def tag(m):
  src=m[1]
  return src+'?v='+hashlib.sha256(pathlib.Path(src.strip('/')).read_bytes()).hexdigest()[:10]
 p.write_text(re.sub(r'(/?assets/[a-z]+\.(?:css|js))(?:\?v=[a-f0-9]+)?',tag,p.read_text()))
