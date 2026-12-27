/**
 * RoutineOS — Google Apps Script Web App Backend
 * Bind to a Google Sheet (e.g., RoutineOS_DB) via Extensions -> Apps Script.
 * Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 */

const SHEET_SCHEMAS = {
  Users: ["Timestamp", "User_ID", "Name", "Email", "Avatar_ID", "Persona", "Work_Type"],
  Routines: ["Timestamp", "Email", "Name", "Persona", "Tasks_JSON", "Completed_Count", "Total_Count", "Routine_Score"],
  Email_Logs: ["Timestamp", "Email", "Routine_Score", "Status"]
};

function getOrCreateSheet_(ss, name) {
  let sheet = ss.getSheetByName(name);
  const headers = SHEET_SCHEMAS[name];
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse_({ ok: true, service: "RoutineOS Apps Script API", timestamp: new Date().toISOString() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const rawPayload =
      (e && e.parameter && e.parameter.payload) ||
      (e && e.postData && e.postData.contents) ||
      "";

    if (!rawPayload) {
      return jsonResponse_({ ok: false, error: "Missing payload" });
    }

    const data = JSON.parse(rawPayload);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const now = new Date();

    if (data.type === "user") {
      const usersSheet = getOrCreateSheet_(ss, "Users");
      usersSheet.appendRow([
        now,
        data.userId || "",
        data.name || "",
        data.email || "",
        data.avatarId || "",
        data.persona || "",
        data.workType || ""
      ]);
      return jsonResponse_({ ok: true, type: "user" });
    }

    // Default / "routine" payload
    const routinesSheet = getOrCreateSheet_(ss, "Routines");
    const emailLogsSheet = getOrCreateSheet_(ss, "Email_Logs");

    const tasks = Array.isArray(data.tasks) ? data.tasks : [];
    const totalCount = Number(data.totalCount ?? tasks.length) || 0;
    const completedCount = Number(data.completedCount ?? tasks.filter(function (t) { return t.done; }).length) || 0;
    const routineScore = Number(data.routineScore ?? (totalCount ? Math.round((completedCount / totalCount) * 100) : 0));

    routinesSheet.appendRow([
      now,
      data.email || "",
      data.name || "",
      data.persona || "",
      JSON.stringify(tasks),
      completedCount,
      totalCount,
      routineScore
    ]);

    let emailStatus = "SKIPPED_NO_EMAIL";
    if (data.email && String(data.email).indexOf("@") > 0) {
      try {
        const subject = "RoutineOS Score Report: " + routineScore + "% (" + (data.persona || "Daily Routine") + ")";
        const taskRowsHtml = tasks.map(function (t) {
          const mark = t.done ? "✅" : "⬜";
          return "<tr>" +
            "<td style='padding:6px 8px;border-bottom:1px solid #e2e8f0;'>" + mark + "</td>" +
            "<td style='padding:6px 8px;border-bottom:1px solid #e2e8f0;'>" + escapeHtml_(t.title || "") + "</td>" +
            "<td style='padding:6px 8px;border-bottom:1px solid #e2e8f0;color:#64748b;'>" + escapeHtml_(t.time || "Anytime") + "</td>" +
            "</tr>";
        }).join("");

        const htmlBody =
          "<div style='font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;'>" +
          "<h2 style='margin:0 0 8px;color:#0f172a;'>RoutineOS Daily Score Report</h2>" +
          "<p style='margin:0 0 16px;color:#475569;'>Hi " + escapeHtml_(data.name || "there") + ", here is your snapshot for <strong>" + escapeHtml_(data.persona || "Daily Routine") + "</strong>:</p>" +
          "<div style='background:#0f172a;color:#f8fafc;padding:16px;border-radius:10px;text-align:center;margin-bottom:16px;'>" +
          "<div style='font-size:32px;font-weight:800;'>" + routineScore + "%</div>" +
          "<div style='font-size:13px;color:#cbd5e1;'>" + completedCount + " of " + totalCount + " tasks completed</div>" +
          "</div>" +
          "<table style='width:100%;border-collapse:collapse;font-size:14px;'>" +
          "<thead><tr><th align='left' style='padding:6px 8px;border-bottom:2px solid #cbd5e1;'>Done</th><th align='left' style='padding:6px 8px;border-bottom:2px solid #cbd5e1;'>Task</th><th align='left' style='padding:6px 8px;border-bottom:2px solid #cbd5e1;'>Time</th></tr></thead>" +
          "<tbody>" + taskRowsHtml + "</tbody>" +
          "</table>" +
          "<p style='margin:18px 0 0;font-size:12px;color:#94a3b8;'>Sent automatically by RoutineOS (Google Sheets + Apps Script).</p>" +
          "</div>";

        MailApp.sendEmail({
          to: data.email,
          subject: subject,
          htmlBody: htmlBody
        });
        emailStatus = "SENT";
      } catch (mailErr) {
        emailStatus = "ERROR: " + (mailErr && mailErr.message ? mailErr.message : String(mailErr));
      }
    }

    emailLogsSheet.appendRow([now, data.email || "", routineScore, emailStatus]);
    return jsonResponse_({ ok: true, type: "routine", routineScore: routineScore, emailStatus: emailStatus });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) });
  } finally {
    lock.releaseLock();
  }
}

function escapeHtml_(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
