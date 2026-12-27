# RoutineOS

Multi-persona daily routine planner + live score emailer built on a zero-cost stack (GitHub Pages + Google Sheets + Google Apps Script + Gmail `MailApp`).

## 1. Google Sheet & Apps Script Setup

1. Create a Google Sheet named **`RoutineOS_DB`**.
2. Add three tabs with exact Row 1 headers (or let `Code.gs` auto-create them on the first POST):
   - **`Users`**: `Timestamp`, `User_ID`, `Name`, `Email`, `Avatar_ID`, `Persona`, `Work_Type`
   - **`Routines`**: `Timestamp`, `Email`, `Name`, `Persona`, `Tasks_JSON`, `Completed_Count`, `Total_Count`, `Routine_Score`
   - **`Email_Logs`**: `Timestamp`, `Email`, `Routine_Score`, `Status`
3. Open **Extensions → Apps Script**, replace the default code with `backend/Code.gs`, and save.
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Authorize Gmail/Sheets permissions when prompted, then copy the generated **`/exec` URL**.

## 2. Wire Frontend & Publish to GitHub Pages

1. Open `app.js` and replace:
   ```js
   const BACKEND_URL = "YOUR_APPS_SCRIPT_EXEC_URL";
   ```
   with your copied `/exec` URL.
2. Push this `routineos/` folder to a GitHub repository.
3. Go to **Settings → Pages → Deploy from branch** (`main` / `/ (root)`).

## 3. Link-Only Verification Checklist

- Open the live GitHub Pages URL in an **incognito window**.
- Verify the 3-step onboarding pill strip, micro-hints, and preloaded starter routine appear immediately.
- Test all 4 themes (`anime`, `marvel`, `simplistic`, `professional`), canvas parallax motion, and chibi mood reactions.
- Submit one test profile + routine with your own email and confirm rows appear in `Users`, `Routines`, and `Email_Logs` (check Spam/Promotions for the first email).
