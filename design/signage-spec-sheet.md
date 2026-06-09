# LocalSpotlight — Digital Signage System Spec Sheet

## Overview
This document specifies the technical requirements and specifications for LocalSpotlight's digital signage system deployed in hotspot venues. This system cycles promotional cards for nearby small businesses on screens in high-foot-traffic areas.

---

## 1. Hardware Requirements

### Display Options

| Option | Specs | Cost Estimate | Best For |
|--------|-------|--------------|----------|
| **Venue-Provided TV** | Any HDMI-capable TV/monitor, 32"–55" recommended | $0 | Tier 1 venues (already have screens on walls) |
| **LocalSpotlight-Provided Monitor** | 32" 1080p TV (e.g., Insignia/TCL/Samsung) | $150–250 | Tier 2 venues (great foot traffic, no screen) |
| **Revenue-Share Screen** | Venue gets a free screen in exchange for hosting | $200–300 | High-traffic venues needing incentive |

### Media Player Options

| Option | Cost | Pros | Cons |
|--------|------|------|------|
| **Amazon Fire TV Stick 4K** | $35–50 | Widely available, WiFi, HDMI-CEC, remote | Needs Amazon account, auto-updates may break |
| **Raspberry Pi 4/5** | $55–85 | Fully controllable, runs 24/7, no account needed | Needs SD card, more setup effort |
| **Used Android Phone + HDMI adapter** | $0–30 | Budget option, pocket-sized | Battery management, reliability concerns |

**Recommendation:** Fire TV Stick for most venues (ease of setup + remote management). Raspberry Pi for venues where we want full control.

### Required Accessories
- HDMI cable (6ft) — $8
- Power strip / extension cord — $10
- Cable management clips — $5
- Screen mount (if wall-mounting) — $20–40
- Ethernet adapter (optional, for reliability) — $15

**Total hardware cost per venue (if providing everything):** $200–350

---

## 2. Software Platform Options

### Recommended: OptiSigns
| Feature | Detail |
|---------|--------|
| **Pricing** | Free tier: 1 screen. Paid: $15/screen/mo (billed annually) or $20/mo |
| **Supported Players** | Fire TV, Android, Raspberry Pi, Chrome, Windows, LG/Samsung SSSP |
| **Content Types** | Images, video, webpages, RSS feeds, QR codes, countdowns |
| **Playlist Management** | Drag-and-drop scheduler, time-based playlists, dayparting |
| **Remote Management** | Cloud dashboard, reboot/screenshot/volume control remotely |
| **Offline Playback** | Content cached locally — continues if internet drops |
| **Free Trial** | 14-day free trial, no credit card needed |

### Alternative: ScreenCloud
- $20/screen/mo (first screen free)
- Excellent for image-only playlists
- Simple interface for non-technical staff

### Alternative: PosterBooking
- Free for 1 screen, $8/screen/mo
- Very budget-friendly
- Fewer features but sufficient for our use case

### Alternative: Custom Solution (Long-term)
- Build a React/Electron app on Raspberry Pi
- Playback controlled via our own admin dashboard
- Eliminates per-screen software fees
- Estimated dev time: 2–4 weeks

---

## 3. Content Specifications

### Promo Card Template Specs

| Property | Specification |
|----------|--------------|
| **Aspect Ratio** | 16:9 (1.78:1) |
| **Resolution** | 1920 × 1080 pixels (Full HD) |
| **Format** | PNG (preferred) or JPEG |
| **File Size** | < 5 MB per card |
| **Orientation** | Landscape only |
| **Safe Zone** | Keep text within 1800 × 960 (60px margin on each side) |
| **Readability** | Minimum text size: 24pt at 100% zoom |
| **Color Profile** | sRGB |

### Rotation Settings

| Setting | Value |
|---------|-------|
| **Card Duration** | 8–12 seconds per card |
| **Total Playlist** | 10–20 cards per screen |
| **Cycle Time** | ~2–3 minutes for a full rotation |
| **Transition** | Cross-fade (1 second) — no flashy transitions |
| **Loop** | Continuous, all day |

### Playlist Composition
- **~70%** subscriber promo cards (paid placements)
- **~15%** LocalSpotlight brand cards (intro card, "how it works", QR code card)
- **~10%** Venue house ads (the venue's own promos/events)
- **~5%** Community announcements (farmer's market, city events — optional)

---

## 4. Installation Procedure

### Step-by-Step Installation

1. **Site Survey**
   - Identify optimal screen placement (eye level, visible from queuing area)
   - Measure distance to nearest power outlet
   - Check WiFi signal strength (or plan ethernet)
   - Note existing TV mount type (VESA pattern)

2. **Hardware Setup**
   ```
   [Power Outlet] → [Power Strip]
                         ↓
   [TV/Monitor] ← HDMI Cable → [Media Player] → [Power]
                                      ↓
                                [WiFi / Ethernet]
   ```

3. **Configuration**
   - Connect media player to venue WiFi
   - Install signage app (OptiSigns/ScreenCloud)
   - Pair device with LocalSpotlight admin account
   - Upload initial playlist (6–8 promo cards + 2 brand cards)
   - Set screen to 1920×1080, disable screensaver/sleep

4. **Testing**
   - Verify all cards display correctly
   - Check readability from 10ft distance
   - Time the full rotation cycle
   - Test QR code scanning (if live)
   - Take a photo for the pitch deck

5. **Maintenance**
   - Remote check-in weekly (via OptiSigns dashboard)
   - Update playlist when new businesses subscribe
   - Full hardware check every 90 days
   - Replace media player if performance degrades

---

## 5. Network Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| **Bandwidth (download)** | 5 Mbps | 10+ Mbps |
| **Bandwidth (upload)** | 1 Mbps | 3+ Mbps |
| **WiFi Standard** | 802.11n | 802.11ac/ax |
| **Signal Strength** | -70 dBm | -60 dBm or better |
| **Uptime** | 95% | 99.9% |
| **Content Caching** | Supported (offline playback) | Required |

---

## 6. Print Signage Backup

For venues without screens (Tier 3) or as a supplement:
- **Size:** A3 or Letter (11×17" or 8.5×11")
- **Paper:** 100lb glossy or matte cardstock
- **Replacement cycle:** Monthly (new businesses + expired promos)
- **Display:** Clear acrylic frame or bulletin board
- **Cost:** ~$2–3 per print (local print shop) or $0.30 (in-house)

---

## 7. Troubleshooting Quick Reference

| Problem | Likely Cause | Fix |
|---------|-------------|-----|
| Black screen | TV off or disconnected power | Check power; use HDMI-CEC to auto-wake |
| No content showing | WiFi down | Auto-plays cached content; wait for reconnect |
| Blurry image | Wrong resolution | Set player to 1920×1080 output |
| Stuck on one card | Software freeze | Remote reboot via OptiSigns dashboard |
| QR code not scanning | Too small or low contrast | Ensure QR is ≥ 2" at 1080p; use dark on light |

---

## 8. Cost Summary Per Venue

| Item | Venue Has TV | We Provide TV |
|-----|-------------|--------------|
| Media Player (Fire Stick) | $35 | $35 |
| Screen/Monitor | $0 | $200 |
| Accessories (cables, mount) | $20 | $40 |
| Software (OptiSigns paid) | $15/mo | $15/mo |
| **Setup cost (one-time)** | **$55** | **$275** |
| **Monthly cost** | **$15** | **$15** |

---

*LocalSpotlight — Digital Signage System v1.0*
*Prepared for team use. Last updated: June 2026.*