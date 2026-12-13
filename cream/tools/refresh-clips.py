#!/usr/bin/env python3
"""Run after adding recordings to audio/: python3 tools/refresh-clips.py
Writes audio/new-clips.json (every mp3 in audio/) and adds the new files to the service-worker precache note.
The app (hh-games-l123.js) reads audio/new-clips.json at start and plays any clip whose name matches a line."""
import os, json
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
names = sorted(f for f in os.listdir(d) if f.endswith('.mp3'))
json.dump(names, open(os.path.join(d, 'new-clips.json'), 'w'))
print(len(names), 'clips listed in audio/new-clips.json')
