# Bi-Co Widget

A Scriptable iOS home-screen widget for the Bi-Co Blue Bus. Supports small (2x2), medium (4x2), and large (4x4). Medium and large are split into two columns: next departures leaving Bryn Mawr on the left, next departures leaving Haverford on the right. Large also shows the next lunch or dinner at Erdman, New Dorm, and the Haverford DC. Extra-large (the full-page 4x6 size on iPhone with iOS 27, or the wide size on iPad) shows both lunch and dinner. On large and extra-large, tapping the bus times opens the bus schedule and tapping a menu opens that dining hall's full menu. Tap the widget to open the official schedule page.

## Install (5 steps)

1. Install **Scriptable** (free) from the App Store.
2. Open `widget.js` in this repo. Copy the entire file.
3. Open Scriptable → tap `+` (top right) → paste → tap ▶ (bottom right) once. It saves itself as "Bi-Co Widget" and deletes the untitled file it was pasted into, then puts up an alert. Close the editor and "Bi-Co Widget" is in your script list.
4. Long-press an empty spot on your home screen → tap the paintbrush (top left) → search "Scriptable" → pick the **small**, **medium**, or **large** size → **Add Widget**.
5. Long-press the new widget → **Edit Widget** → set Script to "Bi-Co Widget".

## Known limitations

- iOS only, Android support may be possible using a similar/same script.
- The Extra Large full page widget is exclusive to iOS 27. Other widgets work on older versions, but I haven't tested it on a device older than iOS 18.
- No live GPS: This widget is timetable-only, there aren't ways to find actual location of bus, and I didn't want to bother with your device's locations.
- School breaks or last minute updates are not included.
- Sun/Sat use a single "leaves HC" column (Stokes). Saturday's Suburban Square and South Lot stops are not shown.
