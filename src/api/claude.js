import { SYSTEM_PROMPT } from '../utils/systemPrompt';

// ─── Gemini API ───────────────────────────────────────────────────────────────

async function callGemini(conversationHistory) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error('VITE_GEMINI_API_KEY is not set');

  // Gemini uses "user" / "model" roles; our history has "user" / "assistant"
  const contents = conversationHistory.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + apiKey,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json', // forces raw JSON, no markdown fences
        },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text().catch(() => response.statusText);
    throw new Error(`Gemini ${response.status}: ${err}`);
  }

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned an empty response');

  // Strip markdown code fences defensively (shouldn't appear with responseMimeType set)
  const clean = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  return JSON.parse(clean);
}

// ─── Mock fallback ────────────────────────────────────────────────────────────

const MOCK_RESPONSES = {
  vpn: {
    diagnosis: 'VPN instability is typically caused by network timeout settings, ISP throttling, or an outdated VPN client. Frequent disconnections every 10 minutes strongly suggest a keepalive/timeout configuration issue.',
    severity: 'medium',
    category: 'Network',
    resolution_steps: [
      'Open your VPN client and go to Settings → Connection. Enable "Keep Alive" or "Reconnect automatically" if available.',
      'Update the VPN client to the latest version from the company portal or IT-approved source.',
      'Switch your network protocol from UDP to TCP inside the VPN settings — TCP is more stable on unstable connections.',
      'Disable any battery-saver or network optimizer apps (e.g., Intel Network Booster) that may be interrupting the connection.',
      'Try connecting from a different network (mobile hotspot) to rule out ISP-level throttling.',
      'If the issue persists, flush DNS: open Command Prompt as Admin and run: ipconfig /flushdns, then reconnect.',
    ],
    needs_escalation: false,
    escalation_ticket: null,
    follow_up_question: 'Does the disconnection happen at exactly 10 minutes every time, or is it approximate? This helps confirm whether it is a timeout setting.',
  },

  sharepoint: {
    diagnosis: 'SharePoint "Access Denied" errors are almost always a permissions issue — either the user was never granted access, their license was changed, or the site permissions were recently modified by an admin.',
    severity: 'high',
    category: 'Access',
    resolution_steps: [
      'Confirm you are signed in with your corporate account (not a personal Microsoft account) at the top-right of the SharePoint page.',
      'Clear your browser cache and cookies, then try opening the SharePoint URL in an Incognito/InPrivate window.',
      'Try a different browser (Edge, Chrome) to rule out a cached credentials issue.',
      "Check if you can access other SharePoint sites — if yes, the issue is specific to this site's permissions.",
      'Ask a colleague with access to verify the site is live and not restricted to a specific group.',
    ],
    needs_escalation: true,
    escalation_ticket: {
      ticket_id: 'ESC-4821',
      priority: 'P2',
      title: 'SharePoint Access Denied — User Cannot Access Site',
      affected_system: 'Microsoft SharePoint Online',
      impact: 'User is blocked from accessing business-critical SharePoint resources, impacting collaboration and productivity.',
      symptoms: [
        '"Access Denied" error message on SharePoint site load',
        'Issue is site-specific (other SharePoint sites may work)',
        'Corporate credentials are being used',
      ],
      troubleshooting_done: [
        'Cleared browser cache and tried Incognito mode',
        'Tested on multiple browsers',
        'Confirmed corporate account is being used',
      ],
      recommended_team: 'Microsoft 365 / Identity & Access Management Team',
      notes: "Please verify the user's SharePoint license and check if they are part of the required Active Directory group for this site. Also confirm no recent permission changes were made by the site admin.",
    },
    follow_up_question: null,
  },

  slow: {
    diagnosis: 'Post-Windows-update slowness is commonly caused by background indexing, Windows Update cleanup tasks, or a driver conflict introduced by the update. The system needs time to settle, but some actions can speed up recovery.',
    severity: 'medium',
    category: 'Performance',
    resolution_steps: [
      'Wait 30–60 minutes after the update and restart once more — Windows runs background optimization tasks post-update that slow the system temporarily.',
      'Open Task Manager (Ctrl+Shift+Esc) → Performance tab. Check CPU, Memory, and Disk usage. Note which process is consuming the most resources.',
      'If "Windows Update" or "TiWorker.exe" is at 100% disk, it is still processing — give it time. If it persists over 2 hours, proceed to the next step.',
      'Run Disk Cleanup: search "Disk Cleanup" → select C: drive → check "Windows Update Cleanup" and "Temporary files" → click OK.',
      "Update all drivers — especially display and chipset drivers — via Device Manager or your laptop manufacturer's support site.",
      'Disable startup programs: Task Manager → Startup tab → disable non-essential apps.',
      'Run System File Checker: open Command Prompt as Admin → type: sfc /scannow and press Enter. Wait for it to complete.',
    ],
    needs_escalation: false,
    escalation_ticket: null,
    follow_up_question: 'Which Windows update was installed (you can check in Settings → Windows Update → Update History)? And is the slowness constant or only at startup?',
  },

  outlook: {
    diagnosis: 'Outlook sync failures are typically caused by a corrupted mailbox profile, an authentication token that has expired, or a conflict with the cached offline data file (.ost).',
    severity: 'medium',
    category: 'Software',
    resolution_steps: [
      'Click the Send/Receive tab in Outlook and click "Update Folder" to force a manual sync.',
      'Check your internet connection and ensure you are connected to the corporate network or VPN.',
      'Sign out of Outlook completely: File → Office Account → Sign Out. Then sign back in with your corporate credentials.',
      'Repair your Outlook profile: Control Panel → Mail → Show Profiles → select your profile → Properties → Email Accounts → Repair.',
      'If still failing, delete and recreate the Outlook profile: Control Panel → Mail → Show Profiles → Remove → Add new profile.',
    ],
    needs_escalation: false,
    escalation_ticket: null,
    follow_up_question: 'Are you seeing a specific error message in Outlook (e.g., "Disconnected", "Trying to connect", or an error code)? That will help narrow down the root cause faster.',
  },

  onedrive: {
    diagnosis: 'Files deleted from OneDrive go to the OneDrive Recycle Bin and are recoverable for up to 93 days. Immediate action is important before the retention period expires or the bin is emptied.',
    severity: 'high',
    category: 'Software',
    resolution_steps: [
      'Go to onedrive.com and sign in with your corporate account.',
      'In the left sidebar, click "Recycle Bin". Search for your file by name.',
      'Select the file and click "Restore" — it will return to its original location.',
      'If the file is not in your personal Recycle Bin, check the SharePoint site Recycle Bin if the file was stored in a shared library.',
      'If the file is not found in the Recycle Bin, it may have been permanently deleted — contact IT immediately as admins have a secondary recycle bin with a further 93-day window.',
    ],
    needs_escalation: true,
    escalation_ticket: {
      ticket_id: 'ESC-3374',
      priority: 'P2',
      title: 'Accidental File Deletion from OneDrive — Recovery Required',
      affected_system: 'Microsoft OneDrive / SharePoint',
      impact: 'Important business file has been deleted and may not be recoverable by the user through self-service. Risk of permanent data loss.',
      symptoms: [
        'File deleted from OneDrive',
        'Not found in user-level Recycle Bin',
        'File may be in admin-level second-stage Recycle Bin',
      ],
      troubleshooting_done: [
        'Checked OneDrive personal Recycle Bin — file not found',
        'Checked SharePoint site Recycle Bin if applicable',
      ],
      recommended_team: 'Microsoft 365 / Data Recovery Team',
      notes: 'Please check the admin-level second-stage Recycle Bin in the SharePoint Admin Center for the deleted file. Time is critical — act before the 93-day retention window closes.',
    },
    follow_up_question: null,
  },

  default: {
    diagnosis: 'I have reviewed your issue. Based on the description, this appears to be a software or configuration problem that can be resolved with targeted troubleshooting steps.',
    severity: 'medium',
    category: 'Other',
    resolution_steps: [
      'Restart the affected application or service completely (close all instances, then reopen).',
      'Restart your computer — this resolves a large percentage of transient IT issues.',
      'Check for pending Windows or application updates and install them, then restart.',
      'If the issue is application-specific, try repairing it: Settings → Apps → select the app → Modify/Repair.',
      'If none of the above work, document exactly what happens (error message, steps to reproduce) and contact the helpdesk for further assistance.',
    ],
    needs_escalation: false,
    escalation_ticket: null,
    follow_up_question: 'Can you describe the exact error message you see, and when did this issue first start?',
  },
};

function getMockResponse(userMessage) {
  const msg = userMessage.toLowerCase();
  if (msg.includes('vpn')) return MOCK_RESPONSES.vpn;
  if (msg.includes('sharepoint') || msg.includes('access denied') || msg.includes('access')) return MOCK_RESPONSES.sharepoint;
  if (msg.includes('slow') || msg.includes('performance') || msg.includes('windows update')) return MOCK_RESPONSES.slow;
  if (msg.includes('outlook') || msg.includes('email') || msg.includes('mail') || msg.includes('sync')) return MOCK_RESPONSES.outlook;
  if (msg.includes('onedrive') || msg.includes('deleted') || msg.includes('file')) return MOCK_RESPONSES.onedrive;
  return MOCK_RESPONSES.default;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function diagnoseIssue(conversationHistory) {
  // Try Gemini first
  try {
    return await callGemini(conversationHistory);
  } catch (err) {
    console.warn('Gemini unavailable, using mock fallback:', err.message);
  }

  // Mock fallback — simulated delay for realism
  await delay(1200 + Math.random() * 800);
  const lastUser = [...conversationHistory].reverse().find(m => m.role === 'user');
  return getMockResponse(lastUser?.content || '');
}
