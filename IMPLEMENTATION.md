# LeadFlow CRM — Implementation Plan & Progress

> This file tracks the full implementation status. Any AI or developer can refer to this for context.

## 🎯 Product Identity
- **Name:** LeadFlow
- **Tagline:** AI-powered lead management for marketing agencies
- **Brand Feel:** Calm, intelligent, efficient — like Linear meets HubSpot
- **Stack:** React (Vite) + Tailwind CSS v4 + dnd-kit + Supabase + OpenAI GPT-4o mini
- **Design System:** Space Grotesk (display), Inter (body), JetBrains Mono (mono)
- **Theme:** `data-theme` attribute on `<html>` (light/dark)

---

## 📋 PS Requirements → Status

| # | Requirement | Component | Status |
|---|------------|-----------|--------|
| 1 | Add lead: name, contact, source, service | `AddLeadModal.jsx` | ✅ Done |
| 2 | Kanban or Table view (New→Contacted→Qualified→Closed) | `KanbanBoard.jsx` + `TableView.jsx` | ✅ Done |
| 3 | Filter leads by source channel | Filter chips in `LeadsPage.jsx` toolbar | ✅ Done |
| 4 | Summary cards: total, per channel, conversion | `Dashboard.jsx` stat cards + funnel | ✅ Done |
| 5 | Update stage: dropdown or drag-and-drop | Kanban drag + inline dropdown in table | ✅ Done |
| 6 | AI follow-up message | `AIModal.jsx` + `ai.js` service | ✅ Done |

## 🌟 Bonus Features

| Feature | Component | Status |
|---------|-----------|--------|
| CSV/Excel import | `ImportModal.jsx` (floating, Google Drive-style) | ✅ Done |
| Column mapping UI | Import stepper with auto-detect | ✅ Done |
| Duplicate detection | Import validation | ✅ Done |
| Dark mode toggle | `data-theme` system | ✅ Done |
| Activity timeline | `LeadContext.jsx` | ✅ Done |
| Toast notifications | `Toast.jsx` | ✅ Done |
| Empty states | `EmptyState.jsx` | ✅ Done |
| 30 realistic dummy leads | `constants.js` | ✅ Done |
| Lead detail drawer | `LeadDetail.jsx` (slide-in panel) | ✅ Done |
| Command palette (⌘K) | `CommandPalette.jsx` | ✅ Done |
| Keyboard shortcuts | A=add lead, ⌘K=command palette | ✅ Done |
| Search (global) | Command palette search | ✅ Done |
| Sample CSV download | Import modal | ✅ Done |
| View toggle (Board/Table) | LeadsPage toolbar | ✅ Done |
| Source filter chips | Clickable chips (not dropdown) | ✅ Done |
| **Auth (Login/Signup)** | `LoginPage.jsx` + `AuthContext.jsx` | ✅ Done |
| **User Profile** | `ProfileModal.jsx` + sidebar/topbar | ✅ Done |
| **Email Tracking** | `email.js` service + `LeadDetail.jsx` emails tab | ✅ Done |
| **AI with Conversation Context** | `ai.js` references email history + replies | ✅ Done |
| **Notification System** | `NotificationPanel.jsx` + bell icon | ✅ Done |
| **Send & Track** | AI modal "Send & Track" button | ✅ Done |
| **Reply Recording** | LeadDetail email tab record reply | ✅ Done |
| **Custom Cursor** | `CustomCursor.jsx` on all pages | ✅ Done |

---

## 🗂️ Database Schema

### leads
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| name | text | Required |
| email | text | Required, validated |
| phone | text | Optional |
| source | text | Google Ads, Instagram, Website, Referral, LinkedIn, Facebook, Email Campaign |
| service | text | e.g. Web Development, SEO |
| stage | text | New, Contacted, Qualified, Closed |
| notes | text | Optional |
| created_at | timestamp | Auto |
| updated_at | timestamp | Auto |

### activities
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| lead_id | uuid | FK → leads |
| type | text | created, status_change, note, ai_generated, email_sent |
| content | text | Description |
| created_at | timestamp | Auto |

### profiles
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | FK → auth.users |
| full_name | text | Display name |
| email | text | From auth |
| phone | text | Contact number |
| company | text | Company/agency name |
| role | text | e.g. Admin, Sales |
| signature | text | Email signature block |
| created_at | timestamp | Auto |
| updated_at | timestamp | Auto |

### emails
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| lead_id | uuid | FK → leads |
| user_id | uuid | FK → auth.users (sender) |
| subject | text | Email subject |
| body | text | Email body content |
| tone | text | professional/friendly/sales/casual |
| status | text | sent, replied |
| reply_text | text | Lead's reply (recorded manually) |
| replied_at | timestamp | When reply was recorded |
| sent_at | timestamp | When email was sent |
| created_at | timestamp | Auto |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx          ✅ (shows real user profile from auth)
│   ├── Topbar.jsx           ✅ (bell icon with notification count)
│   ├── Toast.jsx            ✅
│   ├── SourceBadge.jsx      ✅ (7 sources)
│   ├── LeadCard.jsx         ✅ (draggable, with AI/Edit/Delete)
│   ├── KanbanBoard.jsx      ✅ (DndContext + DragOverlay)
│   ├── KanbanColumn.jsx     ✅ (droppable with colored bullets)
│   ├── TableView.jsx        ✅ (sortable, inline stage dropdown)
│   ├── AddLeadModal.jsx     ✅ (add/edit with validation)
│   ├── AIModal.jsx          ✅ (tone picker, Send & Track, email context)
│   ├── LeadDetail.jsx       ✅ (tabbed: Details/Emails/Activity)
│   ├── EmptyState.jsx       ✅ (contextual messages)
│   ├── ImportModal.jsx      ✅ (floating Google Drive-style)
│   ├── CommandPalette.jsx   ✅ (search + commands + leads)
│   ├── ProfileModal.jsx     ✅ NEW (edit name/email/phone/company/signature)
│   ├── NotificationPanel.jsx ✅ NEW (bell dropdown, reply/email/stage notifs)
│   └── CustomCursor.jsx     ✅ (on login + app pages)
├── pages/
│   ├── Dashboard.jsx        ✅ (stat cards, funnel, source bars, activity)
│   ├── LeadsPage.jsx        ✅ (board/table toggle, filters, search)
│   ├── SettingsPage.jsx     ✅ (profile, theme, data, AI config, auth status)
│   └── LoginPage.jsx        ✅ NEW (login/signup with Supabase Auth)
├── context/
│   ├── LeadContext.jsx      ✅ (CRUD, analytics, Supabase + localStorage)
│   └── AuthContext.jsx      ✅ NEW (login/signup/logout, profile CRUD)
├── services/
│   ├── ai.js                ✅ (OpenAI + templates, email history context)
│   ├── supabase.js          ✅ (auth + profiles + leads + activities + emails)
│   └── email.js             ✅ NEW (send, track, record replies, context builder)
├── data/
│   └── constants.js         ✅ (30 leads, 7 sources, 10 services)
├── App.jsx                  ✅ (AuthGate + centralized modal + notifications)
├── main.jsx                 ✅
└── index.css                ✅ (full design system + login + email + notifs)
```

---

## 🎨 Design Decisions

- **Fonts:** Space Grotesk (display), Inter (body), JetBrains Mono (mono)
- **Colors:** Indigo-600 primary, Cyan-500 secondary, proper light/dark tokens
- **Dark mode:** `data-theme` attribute, custom tokens (not just inverted)
- **Kanban columns:** Color-coded bullets (blue/amber/purple/green)
- **AI personality:** Calm, professional, short — not salesy
- **Import:** Floating modal (Google Drive-style) with minimize/expand
- **Modals:** Centralized in App.jsx to prevent conflicts
- **Accent rule:** Only for actions, AI highlights, and CTAs
- **Interactions:** Layered overlays, no unnecessary page navigation
- **Auth:** Supabase Auth with email+password, auto-creates profile row
- **Email Tracking:** Tied to lead's DB email, replies recorded manually
- **AI Context:** Previous emails + replies fed as conversation context
- **Notifications:** Bell icon dropdown, tracks replies + emails + stage changes

## 🔑 Environment Variables

```
VITE_OPENAI_API_KEY=your_key_here     # Optional — falls back to smart templates
VITE_SUPABASE_URL=your_url            # Supabase project URL
VITE_SUPABASE_PUBLISHABLE_KEY=your_key # Supabase anon/publishable key
```

---

## 🚀 Demo Flow (for judges)

1. Open app → Login page with branded cursor + gradient background
2. Sign up with name/email/password → Supabase creates user + profile
3. Sign in → Dashboard with 4 stat cards (35 leads, 9 conversions, 25.7% rate)
4. View Pipeline Funnel with colored bars + Source breakdown
5. Navigate to Leads → Kanban board with 4 columns (New/Contacted/Qualified/Closed)
6. Drag a lead between columns → instant update + toast + activity log
7. Click AI button → Select tone → Generate follow-up → "Send & Track"
8. Email is tracked in DB + opens mailto → shows in lead's Email tab
9. Click lead card → Detail drawer with tabs (Details / Emails / Activity)
10. In Emails tab → View sent emails → "Record Reply" from lead
11. Reply notification appears in bell icon dropdown
12. Generate next follow-up → AI references previous emails + lead's reply
13. Toggle to Table view → sortable, inline stage dropdowns
14. Filter by "Instagram" → only Instagram leads shown
15. Press ⌘K → Command palette → search leads/run commands
16. Click Import → floating modal → upload CSV → preview → map → import
17. Toggle dark mode → entire app transitions smoothly
18. Settings → Edit Profile (name, phone, company, signature)
19. Profile data used as sender identity in follow-up emails
20. Bell icon → Notification center with email/reply notifications
21. Sign out → returns to login page

---

## 🔄 Remaining / Future

- [x] Supabase backend integration
- [x] Supabase Auth (login/signup/profile)
- [x] Email tracking & Send & Track
- [x] AI conversation context (email history + replies)
- [x] Notification system (bell icon)
- [x] Custom cursor on login/register pages
- [ ] Real OpenAI API connection (key needed in .env)
- [ ] Gmail API integration (real email sending)
- [ ] Multi-user auth (team-based access)
- [ ] Lead detail inline editing
- [ ] Deploy to Vercel/Netlify
