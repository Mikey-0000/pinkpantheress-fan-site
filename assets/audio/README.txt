AUDIO FOLDER
============
This site ships with NO audio. The player will tell you so instead of pretending.

To add audio you have the right to use (your own files, licensed tracks):

1. Put the file here, e.g.  assets/audio/pain.mp3
2. List it in manifest.json, keyed by song id (or by the plain slug):

   {
     "to-hell-with-it-pain": "assets/audio/pain.mp3",
     "fancy-that-tonight":   "assets/audio/tonight.mp3"
   }

Song ids are "<release-id>-<song-slug>". See js/data.js for the full list.

Visitors can also load a file from their own device with the
"load audio file" button on the player. Those files never leave their browser.
