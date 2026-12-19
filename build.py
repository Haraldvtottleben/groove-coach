# Baut index.html aus src/coach.src.html und src/voice.js (Aufruf im Repo-Ordner: python3 build.py)
import re
s=open('src/coach.src.html',encoding='utf-8').read()
v=open('src/voice.js',encoding='utf-8').read()
head='<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
assert '/*VOICE*/' in s
out=s.replace('/*VOICE*/',v,1).replace('<title>Groove-Coach</title>','<title>Groove-Coach</title>',1)
open('index.html','w',encoding='utf-8').write(head+out)
