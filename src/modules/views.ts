import { config } from "../../package.json";
import { getString } from "../utils/locale";
import ApiClient, { PaperMetadata } from "./api";
import LibraryManager from "./library";

interface GraphNode {
  id: string;
  title: string;
  year?: number;
  inLibrary: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

interface GraphLink {
  source: string;
  target: string;
}

export default class Views {
  private api: ApiClient;
  private library: LibraryManager;
  private currentItem: Zotero.Item | null = null;
  private cachedPapers: { references: PaperMetadata[]; citations: PaperMetadata[]; related: PaperMetadata[] } = {
    references: [],
    citations: [],
    related: []
  };
  private activeGraphLoops: Map<string, { loopId: number; win: Window }> = new Map();
  private citationListeners: Map<string, { hover: any; click: any; win: Window; mouseout?: any }> = new Map();

  constructor() {
    this.api = new ApiClient();
    this.library = new LibraryManager();
  }

  /**
   * Called per window to inject CSS stylesheet into main document
   */
  public onMainWindowLoad(win: Window) {
    this.injectStyles(win.document);
  }

  private injectStyles(doc: Document) {
    if (doc.getElementById("semantic-citation-assistant-styles")) return;
    
    const styleEl = doc.createElementNS("http://www.w3.org/1999/xhtml", "style") as HTMLStyleElement;
    styleEl.id = "semantic-citation-assistant-styles";
    styleEl.textContent = `
      .sca-container {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: 8px;
        overflow-y: auto;
        font-family: var(--font-family, sans-serif);
      }
      .sca-section-header {
        font-weight: bold;
        padding: 6px 0;
        margin-top: 10px;
        border-bottom: 1px solid var(--border-color, #ccc);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .sca-paper-list {
        display: flex;
        flex-direction: column;
        margin-bottom: 10px;
      }
      .sca-paper-row {
        display: flex;
        align-items: center;
        padding: 4px;
        border-bottom: 1px dashed var(--border-color, #eee);
        font-size: 12px;
      }
      .sca-paper-row:hover {
        background-color: var(--background-hover, #f0f0f0);
      }
      .sca-paper-title {
        flex-grow: 1;
        cursor: pointer;
        padding-right: 6px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .sca-action-btn {
        cursor: pointer;
        font-weight: bold;
        font-size: 14px;
        width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 3px;
        border: 1px solid #ccc;
      }
      .sca-action-btn:hover {
        background-color: #ddd;
      }
      .sca-tooltip {
        position: absolute;
        background-color: white;
        border: 1px solid #999;
        box-shadow: 2px 2px 8px rgba(0,0,0,0.25);
        padding: 8px;
        border-radius: 4px;
        font-size: 12px;
        max-width: 320px;
        z-index: 10000;
        pointer-events: none;
      }
      .sca-graph-container {
        width: 100%;
        height: 250px;
        border: 1px solid #ccc;
        background-color: #fafafa;
        margin-top: 8px;
      }
    `;
    doc.documentElement.appendChild(styleEl);
  }

  /**
   * Initializes sidebar panel
   */
  public async onInit() {
    ztoolkit.ReaderTabPanel.register(
      getString("tabpanel-reader-tab-label"),
      (
        panel: XUL.TabPanel | undefined,
        deck: XUL.Deck,
        win: Window,
        reader: _ZoteroTypes.ReaderInstance
      ) => {
        if (!panel) return;
        
        // Ensure stylesheet is loaded in this window
        this.injectStyles(win.document);

        const container = win.document.createElementNS("http://www.w3.org/1999/xhtml", "div") as HTMLDivElement;
        container.className = "sca-container";
        
        container.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <h3 style="margin: 0;">Semantic Citation Assistant</h3>
            <button id="sca-refresh-btn" style="padding: 2px 6px;">Refresh</button>
          </div>
          
          <div class="sca-section-header">
            <span>References</span>
            <span id="sca-refs-count" style="font-size: 11px; font-weight: normal;">(0)</span>
          </div>
          <div id="sca-refs-list" class="sca-paper-list"></div>
          
          <div class="sca-section-header">
            <span>Citations</span>
            <span id="sca-cits-count" style="font-size: 11px; font-weight: normal;">(0)</span>
          </div>
          <div id="sca-cits-list" class="sca-paper-list"></div>

          <div class="sca-section-header">
            <span>Related Papers</span>
            <span id="sca-related-count" style="font-size: 11px; font-weight: normal;">(0)</span>
          </div>
          <div id="sca-related-list" class="sca-paper-list"></div>

          <div class="sca-section-header" style="cursor: pointer;" id="sca-graph-toggle">
            <span>Citation Network Graph</span>
            <span style="font-size: 11px; font-weight: normal;">[Show/Hide]</span>
          </div>
          <div id="sca-graph-panel" style="display: none;">
            <svg id="sca-graph-svg" class="sca-graph-container"></svg>
          </div>
        `;
        
        panel.appendChild(container);

        // Bind refresh action
        const refreshBtn = container.querySelector("#sca-refresh-btn") as HTMLButtonElement;
        refreshBtn.addEventListener("click", () => this.refreshData(panel, reader));

        // Bind graph panel toggle
        const graphToggle = container.querySelector("#sca-graph-toggle") as HTMLDivElement;
        const graphPanel = container.querySelector("#sca-graph-panel") as HTMLDivElement;
        graphToggle.addEventListener("click", () => {
          if (graphPanel.style.display === "none") {
            graphPanel.style.display = "block";
            this.startGraphSimulation(panel, reader);
          } else {
            graphPanel.style.display = "none";
            this.stopGraphSimulation(reader);
          }
        });

        // Register split screen buttons and overrides
        this.registerSplitButtons(reader);
        this.registerInTextCitationHooks(reader, panel);

        // Auto-cleanup on window unload (memory leak protection)
        win.addEventListener("unload", () => {
          this.stopGraphSimulation(reader);
          this.removeInTextCitationHooks(reader);
        });

        // Initial fetch
        this.refreshData(panel, reader);
      },
      {
        tabId: "semantic-citation-assistant-tab",
        selectPanel: false,
      }
    );
  }

  /**
   * Refreshes metadata from Semantic Scholar API or falls back to PDF parsing
   */
  private async refreshData(panel: XUL.TabPanel, reader: _ZoteroTypes.ReaderInstance) {
    const itemID = reader.itemID;
    if (!itemID) return;
    const parentItem = Zotero.Items.get(itemID);
    if (!parentItem) return;
    this.currentItem = parentItem;

    const refsList = panel.querySelector("#sca-refs-list") as HTMLDivElement;
    const citsList = panel.querySelector("#sca-cits-list") as HTMLDivElement;
    const relatedList = panel.querySelector("#sca-related-list") as HTMLDivElement;

    refsList.innerHTML = "<div style='font-size: 11px; padding: 4px;'>Loading...</div>";
    citsList.innerHTML = "";
    relatedList.innerHTML = "";

    const doi = parentItem.getField("DOI") as string;
    const title = parentItem.getField("title") as string;

    let paperId = await this.api.getPaperId({ doi, title });
    if (!paperId) {
      // Local fallback parsing
      refsList.innerHTML = "<div style='font-size: 11px; padding: 4px;'>Parsing local PDF...</div>";
      const parsedRefs = await this.parsePdfReferences(reader);
      this.cachedPapers.references = parsedRefs;
      this.cachedPapers.citations = [];
      this.cachedPapers.related = [];
    } else {
      // API querying
      try {
        const [refs, cits, related] = await Promise.all([
          this.api.getReferences(paperId),
          this.api.getCitations(paperId),
          this.api.getRecommendations(paperId)
        ]);
        this.cachedPapers = { references: refs, citations: cits, related: related };
      } catch (e) {
        Zotero.debug("[Semantic Citation] API Fetch error: " + e);
        refsList.innerHTML = "<div style='font-size: 11px; color: red;'>API Query Limit / Error.</div>";
        return;
      }
    }

    // Populate lists
    this.populateList(refsList, panel.querySelector("#sca-refs-count")!, this.cachedPapers.references);
    this.populateList(citsList, panel.querySelector("#sca-cits-count")!, this.cachedPapers.citations);
    this.populateList(relatedList, panel.querySelector("#sca-related-count")!, this.cachedPapers.related);

    // Refresh active graph if visible
    const graphPanel = panel.querySelector("#sca-graph-panel") as HTMLDivElement;
    if (graphPanel.style.display !== "none") {
      this.startGraphSimulation(panel, reader);
    }
  }

  /**
   * Helper to parse references directly from PDF text layer
   */
  private async parsePdfReferences(reader: _ZoteroTypes.ReaderInstance): Promise<PaperMetadata[]> {
    const PDFViewerApplication = (reader._internalReader._lastView as any)._iframeWindow.PDFViewerApplication;
    await PDFViewerApplication.pdfLoadingTask.promise;
    await PDFViewerApplication.pdfViewer.pagesPromise;

    const pdfDocument = PDFViewerApplication.pdfDocument;
    const numPages = pdfDocument.numPages;
    const pagesToScan = Math.min(numPages, 4);

    let fullText = "";
    for (let i = numPages; i > numPages - pagesToScan && i >= 1; i--) {
      try {
        const page = await pdfDocument.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(" ");
        fullText = pageText + "\n" + fullText;
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error reading PDF page: " + e);
      }
    }

    // Parse reference lists using regex markers
    const refStart = fullText.search(/(References|Bibliography|参考文献)/i);
    if (refStart === -1) return [];

    const refText = fullText.slice(refStart);
    const parsed: PaperMetadata[] = [];
    const entries = refText.split(/(?=\[\d+\]|\(\d+\)|\d+\.\s+[A-Z])/);

    entries.slice(1).forEach((entry, idx) => {
      const cleanText = entry.replace(/[\n\r]/g, " ").trim();
      if (cleanText.length < 20) return;

      // Extract year, authors, title
      const yearMatch = cleanText.match(/\b(19|20)\d{2}\b/);
      const year = yearMatch ? parseInt(yearMatch[0], 10) : undefined;
      const title = cleanText.substring(0, 80) + "...";

      parsed.push({
        paperId: `local-${idx}`,
        title: title,
        year: year,
        authors: ["Unknown Author"],
        description: cleanText
      });
    });

    return parsed;
  }

  /**
   * Helper to populate standard list subsections with year-based colors and opacities
   */
  private async populateList(listDiv: HTMLDivElement, countSpan: HTMLElement, papers: PaperMetadata[]) {
    listDiv.innerHTML = "";
    countSpan.textContent = `(${papers.length})`;
    
    if (papers.length === 0) {
      listDiv.innerHTML = "<div style='font-size: 11px; padding: 4px; color: #888;'>No records found.</div>";
      return;
    }

    for (const paper of papers) {
      const row = document.createElementNS("http://www.w3.org/1999/xhtml", "div") as HTMLDivElement;
      row.className = "sca-paper-row";

      // Match item locally
      const localItem = await this.library.searchLibraryItem({
        doi: paper.doi,
        arxiv: paper.arxiv,
        title: paper.title
      });

      const inLibrary = localItem !== null;

      // Interpolate colors based on year
      const currentYear = new Date().getFullYear();
      const pubYear = paper.year || (currentYear - 20);
      const age = Math.min(20, Math.max(0, currentYear - pubYear));
      const factor = age / 20.0; // 0 (new) to 1 (old)

      let itemColor = "#333";
      if (inLibrary) {
        const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryFrom`) as string;
        const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryTo`) as string;
        itemColor = this.interpolateHexColors(fromVal, toVal, 1 - factor);
      } else {
        const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryFrom`) as string;
        const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryTo`) as string;
        itemColor = this.interpolateHexColors(fromVal, toVal, 1 - factor);
      }

      // Check library match opacity setting
      if (!inLibrary) {
        const opacity = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.notInLibraryOpacity`) as string;
        row.style.opacity = opacity;
      }

      const cleanTitle = paper.title.length > 50 ? paper.title.slice(0, 50) + "..." : paper.title;

      row.innerHTML = `
        <span class="sca-paper-title" style="color: ${itemColor};" title="${paper.title}">${cleanTitle}</span>
        <span class="sca-action-btn" id="sca-act-${paper.paperId}">${inLibrary ? "-" : "+"}</span>
      `;

      listDiv.appendChild(row);

      // Handle hover tooltip card
      const titleSpan = row.querySelector(".sca-paper-title") as HTMLSpanElement;
      this.bindTooltipCard(titleSpan, paper, inLibrary);

      // Handle action click
      const actBtn = row.querySelector(`#sca-act-${paper.paperId}`) as HTMLSpanElement;
      actBtn.addEventListener("click", async () => {
        if (inLibrary) {
          // Remove relation
          if (this.currentItem && localItem) {
            await this.library.unlinkBidirectionalRelations(this.currentItem, localItem);
            actBtn.textContent = "+";
            row.style.opacity = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.notInLibraryOpacity`) as string;
          }
        } else {
          // Add/Import item
          actBtn.textContent = "Loading...";
          try {
            let imported = null;
            if (paper.doi) {
              imported = await this.library.createItemFromIdentifiers({ DOI: paper.doi }, this.currentItem ? this.currentItem.getCollections() : []);
            }
            if (imported && this.currentItem) {
              await this.library.linkBidirectionalRelations(this.currentItem, imported);
              actBtn.textContent = "-";
              row.style.opacity = "1";
            } else {
              actBtn.textContent = "+";
            }
          } catch (err) {
            Zotero.debug("[Semantic Citation] Import error: " + err);
            actBtn.textContent = "+";
          }
        }
      });
    }
  }

  /**
   * Helper to interpolate colors
   */
  private interpolateHexColors(color1: string, color2: string, factor: number): string {
    const c1 = this.parseHex(color1 || "#888888");
    const c2 = this.parseHex(color2 || "#222222");
    const r = Math.round(c1.r + (c2.r - c1.r) * factor);
    const g = Math.round(c1.g + (c2.g - c1.g) * factor);
    const b = Math.round(c1.b + (c2.b - c1.b) * factor);
    return `rgb(${r}, ${g}, ${b})`;
  }

  private parseHex(hex: string) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  /**
   * Hover details tooltip card binding
   */
  private bindTooltipCard(element: HTMLElement, paper: PaperMetadata, inLibrary: boolean) {
    let tooltip: HTMLDivElement | null = null;
    let timer: number | null = null;
    
    // Sandbox safe window resolves
    const win = element.ownerDocument?.defaultView || window;
    const doc = element.ownerDocument || win.document;

    element.addEventListener("mouseenter", (event) => {
      const waitTime = parseInt(Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.showTipAfterMillisecond`) as string, 10) || 200;
      timer = win.setTimeout(() => {
        tooltip = doc.createElementNS("http://www.w3.org/1999/xhtml", "div") as HTMLDivElement;
        tooltip.className = "sca-tooltip";
        
        const authorsText = paper.authors.join(", ") || "Unknown Authors";
        tooltip.innerHTML = `
          <div style="font-weight: bold; margin-bottom: 4px;">${paper.title}</div>
          <div style="color: #555; margin-bottom: 4px; font-size: 11px;">${authorsText} (${paper.year || "N/A"}) - ${paper.venue || "No Venue"}</div>
          <div style="margin-bottom: 6px; font-style: italic; font-size: 11px;">Citations: ${paper.citationCount || 0} | References: ${paper.referenceCount || 0}</div>
          <div style="font-size: 11px; max-height: 100px; overflow-y: auto; border-top: 1px solid #ccc; padding-top: 4px;">
            ${paper.abstract || paper.description || "No abstract available."}
          </div>
          <div style="margin-top: 4px; font-weight: bold; color: ${inLibrary ? "green" : "red"}">${inLibrary ? "[In Zotero Library]" : "[Not in Library]"}</div>
        `;

        doc.documentElement.appendChild(tooltip);
        
        // Position relative to hovered element using correct window scroll
        const rect = element.getBoundingClientRect();
        tooltip.style.left = `${rect.left + win.scrollX}px`;
        tooltip.style.top = `${rect.bottom + win.scrollY + 5}px`;
      }, waitTime);
    });

    element.addEventListener("mouseleave", () => {
      if (timer) win.clearTimeout(timer);
      if (tooltip) {
        tooltip.remove();
        tooltip = null;
      }
    });
  }

  /**
   * PDF split screen buttons
   */
  private async registerSplitButtons(reader: _ZoteroTypes.ReaderInstance) {
    let _win: any;
    let retries = 0;
    while (!(_win = (reader?._iframeWindow as any)?.wrappedJSObject)) {
      if (retries++ > 100 || !Zotero.Reader.getByTabID(reader.tabID)) {
        return;
      }
      await Zotero.Promise.delay(10);
    }
    const parent = _win.document.querySelector("#toolbarViewerLeft");
    const ref = _win.document.querySelector("#pageNumber");
    if (!parent || !ref || _win.document.querySelector("#sca-split-horizontally")) return;

    const styles = "width: 18px; height: 18px; margin: 0 2px; border: 1px solid #ccc; cursor: pointer; background-position: center; background-repeat: no-repeat; background-size: 12px 12px;";

    const splitBtnContainer = _win.document.createElement("div");
    splitBtnContainer.style.display = "inline-flex";
    splitBtnContainer.style.alignItems = "center";
    splitBtnContainer.innerHTML = `
      <button id="sca-split-horizontally" style="${styles} background-image: url('chrome://${config.addonRef}/content/icons/horizontally.png');" title="Split Horizontally"></button>
      <button id="sca-split-vertically" style="${styles} background-image: url('chrome://${config.addonRef}/content/icons/split.png');" title="Split Vertically"></button>
    `;

    parent.insertBefore(splitBtnContainer, ref);

    _win.document.querySelector("#sca-split-horizontally").addEventListener("click", () => reader.menuCmd("splitHorizontally"));
    _win.document.querySelector("#sca-split-vertically").addEventListener("click", () => reader.menuCmd("splitVertically"));
  }

  /**
   * Registers hover and click overrides for in-text citation markers (delegated and leak-safe)
   */
  private async registerInTextCitationHooks(reader: _ZoteroTypes.ReaderInstance, panel: XUL.TabPanel) {
    let _win: any;
    let retries = 0;
    while (!(_win = (reader?._iframeWindow as any)?.wrappedJSObject)) {
      if (retries++ > 100 || !Zotero.Reader.getByTabID(reader.tabID)) {
        return;
      }
      await Zotero.Promise.delay(50);
    }

    let tooltip: HTMLDivElement | null = null;
    let timer: number | null = null;
    let currentHoveredTarget: HTMLElement | null = null;

    // Delegated mouseover/mouseout listeners to prevent leaks
    const hoverListener = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === "A" && target.getAttribute("href")?.startsWith("#")) {
        if (currentHoveredTarget === target) return;
        currentHoveredTarget = target;

        const href = target.getAttribute("href")!;
        const idxMatch = href.match(/\d+/);
        if (idxMatch) {
          const idx = parseInt(idxMatch[0], 10) - 1;
          const paper = this.cachedPapers.references[idx];
          if (paper && Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.hoverLink`)) {
            const waitTime = parseInt(Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.showTipAfterMillisecond`) as string, 10) || 200;
            if (timer) _win.clearTimeout(timer);
            timer = _win.setTimeout(() => {
              tooltip = _win.document.createElementNS("http://www.w3.org/1999/xhtml", "div") as HTMLDivElement;
              tooltip.className = "sca-tooltip";
              
              const authorsText = paper.authors.join(", ") || "Unknown Authors";
              tooltip.innerHTML = `
                <div style="font-weight: bold; margin-bottom: 4px;">${paper.title}</div>
                <div style="color: #555; margin-bottom: 4px; font-size: 11px;">${authorsText} (${paper.year || "N/A"}) - ${paper.venue || "No Venue"}</div>
                <div style="margin-bottom: 6px; font-style: italic; font-size: 11px;">Citations: ${paper.citationCount || 0} | References: ${paper.referenceCount || 0}</div>
                <div style="font-size: 11px; max-height: 100px; overflow-y: auto; border-top: 1px solid #ccc; padding-top: 4px;">
                  ${paper.abstract || paper.description || "No abstract available."}
                </div>
              `;

              _win.document.documentElement.appendChild(tooltip);
              const rect = target.getBoundingClientRect();
              tooltip.style.left = `${rect.left + _win.scrollX}px`;
              tooltip.style.top = `${rect.bottom + _win.scrollY + 5}px`;
            }, waitTime);
          }
        }
      }
    };

    const mouseOutListener = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === "A" && target.getAttribute("href")?.startsWith("#")) {
        currentHoveredTarget = null;
        if (timer) _win.clearTimeout(timer);
        if (tooltip) {
          tooltip.remove();
          tooltip = null;
        }
      }
    };

    const clickListener = async (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === "A" && target.getAttribute("href")?.startsWith("#")) {
        const href = target.getAttribute("href")!;
        if (Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.clickLink`)) {
          event.preventDefault();
          event.stopPropagation();
          
          const cmd = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.clickLink.cmd`) as string;
          await reader.menuCmd(cmd as any);
          
          let secondWin: any;
          while (!(secondWin = (_win.secondViewIframeWindow || _win.wrappedJSObject?.secondViewIframeWindow))) {
            if (!Zotero.Reader.getByTabID(reader.tabID)) return;
            await Zotero.Promise.delay(50);
          }
          
          const app = secondWin.wrappedJSObject?.PDFViewerApplication || secondWin.PDFViewerApplication;
          if (app && app.pdfViewer && app.pdfViewer.linkService) {
            app.pdfViewer.linkService.goToDestination(href.slice(1));
          }
        }
      }
    };

    _win.document.addEventListener("mouseover", hoverListener);
    _win.document.addEventListener("mouseout", mouseOutListener);
    _win.document.addEventListener("click", clickListener);

    this.citationListeners.set(reader.itemID!.toString(), {
      hover: hoverListener,
      click: clickListener,
      win: _win,
      mouseout: mouseOutListener
    });
  }

  private removeInTextCitationHooks(reader: _ZoteroTypes.ReaderInstance) {
    const readerID = reader.itemID!.toString();
    const hooks = this.citationListeners.get(readerID);
    if (hooks) {
      try {
        hooks.win.document.removeEventListener("mouseover", hooks.hover);
        if (hooks.mouseout) {
          hooks.win.document.removeEventListener("mouseout", hooks.mouseout);
        }
        hooks.win.document.removeEventListener("click", hooks.click);
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error unlinking citation listeners: " + e);
      }
      this.citationListeners.delete(readerID);
    }
  }

  /**
   * Forces layouts of citation network nodes inside SVG pane (Safe from async race conditions)
   */
  private async startGraphSimulation(panel: XUL.TabPanel, reader: _ZoteroTypes.ReaderInstance) {
    const readerID = reader.itemID!.toString();
    this.stopGraphSimulation(reader);

    const svg = panel.querySelector("#sca-graph-svg") as unknown as SVGSVGElement;
    if (!svg) return;
    svg.innerHTML = "";

    const mode = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.graphMode`) as string;
    const width = svg.clientWidth || 250;
    const height = svg.clientHeight || 250;

    // Filter nodes based on selected graph mode
    const rawNodes: PaperMetadata[] = [
      ...(this.currentItem ? [{ paperId: "root", title: this.currentItem.getField("title"), year: parseInt(this.currentItem.getField("year"), 10) || new Date().getFullYear(), authors: [] } as any] : []),
      ...this.cachedPapers.references,
      ...this.cachedPapers.citations,
      ...this.cachedPapers.related
    ];

    const nodesMap: Map<string, GraphNode> = new Map();
    const links: GraphLink[] = [];

    // Deduplicate nodes asynchronously (Race protection)
    await Promise.all(rawNodes.map(async (paper) => {
      if (nodesMap.has(paper.paperId)) return;

      const localItem = await this.library.searchLibraryItem({
        doi: paper.doi,
        arxiv: paper.arxiv,
        title: paper.title
      });
      const inLibrary = localItem !== null || paper.paperId === "root";

      // Filter modes
      if (mode === "library" && !inLibrary) return;

      // Color coding
      const currentYear = new Date().getFullYear();
      const pubYear = paper.year || (currentYear - 20);
      const age = Math.min(20, Math.max(0, currentYear - pubYear));
      const factor = age / 20.0;
      let color = "#888";

      if (inLibrary) {
        const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryFrom`) as string;
        const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryTo`) as string;
        color = this.interpolateHexColors(fromVal, toVal, 1 - factor);
      } else {
        const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryFrom`) as string;
        const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryTo`) as string;
        color = this.interpolateHexColors(fromVal, toVal, 1 - factor);
      }

      nodesMap.set(paper.paperId, {
        id: paper.paperId,
        title: paper.title,
        year: paper.year,
        inLibrary,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        color
      });
    }));

    // Build edges (Link nodes to central root node)
    nodesMap.forEach((node) => {
      if (node.id !== "root" && nodesMap.has("root")) {
        links.push({ source: "root", target: node.id });
      }
    });

    const nodes = Array.from(nodesMap.values());
    const win = panel.ownerDocument?.defaultView || window;
    const doc = panel.ownerDocument || win.document;

    // Create SVG elements
    const linkGroup = svg.appendChild(doc.createElementNS("http://www.w3.org/2000/svg", "g"));
    const nodeGroup = svg.appendChild(doc.createElementNS("http://www.w3.org/2000/svg", "g"));

    const linkElements = links.map(() => {
      const line = doc.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("stroke", "#ccc");
      line.setAttribute("stroke-width", "1.5");
      return linkGroup.appendChild(line);
    });

    const nodeElements = nodes.map((node) => {
      const circle = doc.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("r", node.id === "root" ? "8" : "5");
      circle.setAttribute("fill", node.color);
      circle.setAttribute("stroke", "#fff");
      circle.setAttribute("stroke-width", "1.5");
      circle.style.opacity = node.inLibrary ? "1.0" : "0.5";
      circle.style.cursor = "pointer";
      
      const title = doc.createElementNS("http://www.w3.org/2000/svg", "title");
      title.textContent = `${node.title} (${node.year || "N/A"})`;
      circle.appendChild(title);

      return nodeGroup.appendChild(circle);
    });

    // Run simple verlet force simulation loop on correct window context
    const stepSimulation = () => {
      const k = 0.04;
      const rep = 160;
      const damp = 0.85;

      // Charge repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const n1 = nodes[i];
          const n2 = nodes[j];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 120) {
            const force = rep / (dist * dist);
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            n1.vx -= fx;
            n1.vy -= fy;
            n2.vx += fx;
            n2.vy += fy;
          }
        }
      }

      // Spring attraction
      links.forEach((link, idx) => {
        const n1 = nodesMap.get(link.source);
        const n2 = nodesMap.get(link.target);
        if (n1 && n2) {
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = k * (dist - 50);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          n1.vx += fx;
          n1.vy += fy;
          n2.vx -= fx;
          n2.vy -= fy;
        }
      });

      // Gravity and bounds updates
      const cx = width / 2;
      const cy = height / 2;
      nodes.forEach((node, idx) => {
        node.vx += (cx - node.x) * 0.015;
        node.vy += (cy - node.y) * 0.015;

        node.x += node.vx;
        node.y += node.vy;
        node.vx *= damp;
        node.vy *= damp;

        // Apply SVG bounds
        node.x = Math.max(10, Math.min(width - 10, node.x));
        node.y = Math.max(10, Math.min(height - 10, node.y));

        // Render nodes
        nodeElements[idx].setAttribute("cx", node.x.toString());
        nodeElements[idx].setAttribute("cy", node.y.toString());
      });

      // Render lines
      links.forEach((link, idx) => {
        const n1 = nodesMap.get(link.source);
        const n2 = nodesMap.get(link.target);
        if (n1 && n2) {
          linkElements[idx].setAttribute("x1", n1.x.toString());
          linkElements[idx].setAttribute("y1", n1.y.toString());
          linkElements[idx].setAttribute("x2", n2.x.toString());
          linkElements[idx].setAttribute("y2", n2.y.toString());
        }
      });

      const nextLoop = win.requestAnimationFrame(stepSimulation);
      this.activeGraphLoops.set(readerID, { loopId: nextLoop, win });
    };

    stepSimulation();
  }

  private stopGraphSimulation(reader: _ZoteroTypes.ReaderInstance) {
    const readerID = reader.itemID!.toString();
    const entry = this.activeGraphLoops.get(readerID);
    if (entry) {
      entry.win.cancelAnimationFrame(entry.loopId);
      this.activeGraphLoops.delete(readerID);
    }
  }

  /**
   * Called during bootstrap shutdown to clean up all active listeners and animation loops
   */
  public onShutdown() {
    // Cancel all animation simulation loops
    for (const [readerID, entry] of this.activeGraphLoops.entries()) {
      try {
        entry.win.cancelAnimationFrame(entry.loopId);
      } catch (e) {
        // Ignore
      }
    }
    this.activeGraphLoops.clear();

    // Clean up all delegated window hooks
    for (const [readerID, hooks] of this.citationListeners.entries()) {
      try {
        hooks.win.document.removeEventListener("mouseover", hooks.hover);
        if (hooks.mouseout) {
          hooks.win.document.removeEventListener("mouseout", hooks.mouseout);
        }
        hooks.win.document.removeEventListener("click", hooks.click);
      } catch (e) {
        // Ignore
      }
    }
    this.citationListeners.clear();
  }
}