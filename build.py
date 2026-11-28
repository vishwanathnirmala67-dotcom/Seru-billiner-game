import sys,glob
test='test' in sys.argv
css=open('src/style.css').read(); body=open('src/body.html').read()
files=sorted(glob.glob('src/[0-9][0-9]-*.js'))
if not test: files=[f for f in files if not f.endswith('99-test.js')]
js='\n'.join(open(f).read() for f in files)
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>SHERU — The Billionaire King</title>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#000000">
<style>{css}</style></head><body>{body}<script>{js}</script></body></html>'''
out='dist/sheru-test.html' if test else 'dist/sheru.html'
open(out,'w').write(html); print(out,len(html)//1024,'KB')
