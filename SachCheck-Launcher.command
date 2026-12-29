#!/bin/bash
# SachCheck AI — double-click launcher (Mac)
cd "$(dirname "$0")"
echo "SachCheck AI shuru ho raha hai..."
echo "Browser mein khul jayega: http://localhost:8765"
echo "Band karne ke liye is window mein Ctrl+C dabao."
(sleep 1 && open "http://localhost:8765/index.html") &
python3 -m http.server 8765
