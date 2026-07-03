# Semantic Citation Assistant

A premium, custom Zotero 9 compatible bootstrap plugin that fetches, colors, and visualizes paper references, citations, and related works directly inside Zotero's PDF Reader.

---

## Key Features

1. **Integrated Reader Sidebar Panel**:
   - Lists cited papers (**References**), citing papers (**Citations**), and recommendations (**Related Papers**) using the public Semantic Scholar REST API.
   - Falls back to local PDF text extraction to parse bibliographies if online APIs cannot match a document.

2. **Year-Based Color Interpolation & Matching**:
   - Colors bibliography rows dynamically based on the age of publication using smooth HSL/RGB interpolation.
   - Cross-references local Zotero library entries and applies custom color scales/opacities for items already in the library vs. external recommendations.

3. **Interactive SVG Network Graph**:
   - Renders interactive force-directed node connection graphs directly inside the panel.
   - Supports three graph visualization modes: **Library** (local relationships), **Queries** (API connections), and **Dual** (combined).
   - Animates coordinate layouts in real-time using a customized Verlet physics engine.

4. **In-Text Citation Previews**:
   - Hovering over PDF citation markers (e.g. `[1]`) opens a floating details card detailing its abstract, authors, venue, and year.

5. **Smart Split-Screen Navigation**:
   - Injects split horizontal/vertical navigation buttons in Zotero's PDF Viewer.
   - Clicking an in-text citation opens the PDF in split-screen mode and scrolls the secondary view directly to the corresponding bibliography entry.

6. **Dedicated Preferences Panel**:
   - Configures the Semantic Scholar API Key, age/color matching boundaries, opacity settings, and auto-refresh rules inside Zotero's global Settings panel.

---

## Build & Installation

### Requirements
- Node.js (v18+)
- npm

### Installation
1. Compile the plugin package:
   ```bash
   npm install
   npm run build-prod
   ```
2. Open Zotero 9.
3. Open **Tools** > **Add-ons**.
4. Click the gear icon in the top right, select **Install Add-on From File...**, and choose the compiled bundle at `build/semantic-citation-assistant.xpi`.
5. Restart Zotero when prompted.
