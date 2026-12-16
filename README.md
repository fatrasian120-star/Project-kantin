# Tugas Mengamati Antrean Kantin
Render di GitHub: push folder ini ke repo, lalu Actions > render-short > Run workflow. Hasil MP4 ada di artifact "video".
Lokal: `npm i playwright && npx playwright install chromium`, lalu `node render.mjs frames "0-2376"`, `python3 audio.py && python3 mix.py voice.wav music.wav sfx.wav`, `bash finish2.sh "Judul"`.
Butuh Node 22, Python 3 + numpy, ffmpeg. Satu frame sekitar 1,5-2,5 detik di CPU.
