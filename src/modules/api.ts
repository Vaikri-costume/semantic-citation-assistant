import Requests from "./requests";
import { config } from "../../package.json";

export interface PaperMetadata {
  paperId: string;
  title: string;
  year?: number;
  authors: string[];
  abstract?: string;
  venue?: string;
  doi?: string;
  arxiv?: string;
  url?: string;
  citationCount?: number;
  referenceCount?: number;
  description?: string;
}

export default class ApiClient {
  private requests: Requests;

  constructor() {
    this.requests = new Requests();
  }

  public clearCache(): void {
    this.requests.clearCache();
  }

  /**
   * Helper to construct auth headers with custom Semantic Scholar API key
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      "User-Agent": "Semantic-Citation-Assistant/1.0"
    };
    try {
      const apiKey = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.apiKey`) as string;
      if (apiKey && apiKey.trim().length > 0) {
        headers["x-api-key"] = apiKey.trim();
      }
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error retrieving API Key pref: " + e);
    }
    return headers;
  }

  /**
   * Translates a DOI, arXiv ID, or title to Semantic Scholar Paper ID
   */
  public async getPaperId(identifiers: { doi?: string; arxiv?: string; title?: string }): Promise<string | null> {
    if (identifiers.doi) {
      let cleanDoi = identifiers.doi.trim();
      try {
        cleanDoi = decodeURIComponent(cleanDoi);
      } catch (e) {}
      cleanDoi = cleanDoi.replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, "");
      cleanDoi = cleanDoi.replace(/^doi:/i, "").trim();
      if (cleanDoi.length > 0) {
        return `DOI:${cleanDoi}`;
      }
    }
    if (identifiers.arxiv) {
      let cleanArxiv = identifiers.arxiv.trim();
      try {
        cleanArxiv = decodeURIComponent(cleanArxiv);
      } catch (e) {}
      cleanArxiv = cleanArxiv.replace(/^(https?:\/\/)?arxiv\.org\/(abs|pdf|html)\//i, "");
      cleanArxiv = cleanArxiv.replace(/^arxiv:/i, "").trim();
      cleanArxiv = cleanArxiv.replace(/v\d+$/i, "");
      if (cleanArxiv.length > 0) {
        return `ARXIV:${cleanArxiv}`;
      }
    }
    if (identifiers.title) {
      try {
        const searchUrl = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(identifiers.title)}&limit=1&fields=paperId`;
        const response = await this.requests.get(searchUrl, "json", this.getHeaders());
        if (response && response.data && response.data.length > 0) {
          return response.data[0].paperId;
        }
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error searching paper ID by title: " + e);
      }
    }
    return null;
  }

  /**
   * Fetches detailed paper metadata
   */
  public async getPaperMetadata(paperId: string): Promise<PaperMetadata | null> {
    try {
      const fields = "title,authors,abstract,year,venue,externalIds,citationCount,referenceCount";
      const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}?fields=${fields}`;
      const response = await this.requests.get(url, "json", this.getHeaders());
      if (!response) return null;
      return this.parsePaper(response);
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error fetching paper metadata: " + e);
      return null;
    }
  }

  /**
   * Fetches papers cited by the given paper (References)
   */
  public async getReferences(paperId: string, limit = 50): Promise<PaperMetadata[]> {
    try {
      const fields = "citedPaper.title,citedPaper.authors,citedPaper.abstract,citedPaper.year,citedPaper.venue,citedPaper.externalIds,citedPaper.citationCount,citedPaper.referenceCount";
      const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}/references?fields=${fields}&limit=${limit}`;
      const response = await this.requests.get(url, "json", this.getHeaders());
      if (!response || !response.data) return [];
      return response.data
        .map((item: any) => item.citedPaper ? this.parsePaper(item.citedPaper) : null)
        .filter((p: any) => p !== null);
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error fetching references: " + e);
      return [];
    }
  }

  /**
   * Fetches papers citing the given paper (Citations)
   */
  public async getCitations(paperId: string, limit = 50): Promise<PaperMetadata[]> {
    try {
      const fields = "citingPaper.title,citingPaper.authors,citingPaper.abstract,citingPaper.year,citingPaper.venue,citingPaper.externalIds,citingPaper.citationCount,citingPaper.referenceCount,contexts,intents";
      const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}/citations?fields=${fields}&limit=${limit}`;
      const response = await this.requests.get(url, "json", this.getHeaders());
      if (!response || !response.data) return [];
      return response.data
        .map((item: any) => {
          if (!item.citingPaper) return null;
          const paper = this.parsePaper(item.citingPaper);
          if (item.contexts && item.contexts.length > 0) {
            const intentStr = item.intents && item.intents.length > 0 ? ` [${item.intents[0]}]` : "";
            paper.description = `"${item.contexts[0]}"${intentStr}`;
          }
          return paper;
        })
        .filter((p: any) => p !== null);
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error fetching citations: " + e);
      return [];
    }
  }

  /**
   * Fetches similar recommended papers (Related)
   */
  public async getRecommendations(paperId: string, limit = 20): Promise<PaperMetadata[]> {
    try {
      const fields = "title,authors,abstract,year,venue,externalIds,citationCount,referenceCount";
      const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}/recommendations?fields=${fields}&limit=${limit}`;
      const response = await this.requests.get(url, "json", this.getHeaders());
      if (!response || !response.data) return [];
      return response.data
        .map((item: any) => this.parsePaper(item))
        .filter((p: any) => p !== null);
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error fetching recommendations: " + e);
      return [];
    }
  }

  /**
   * Parser mapper helper
   */
  private parsePaper(raw: any): PaperMetadata {
    if (!raw) {
      return { paperId: "", title: "Untitled Paper", authors: [] };
    }
    const authors = Array.isArray(raw.authors)
      ? raw.authors.map((a: any) => a.name || "")
      : [];
    const ext = raw.externalIds || {};
    
    let url = undefined;
    if (ext.DOI) {
      url = `https://doi.org/${ext.DOI}`;
    } else if (ext.ArXiv) {
      url = `https://arxiv.org/abs/${ext.ArXiv}`;
    }

    return {
      paperId: raw.paperId || "",
      title: raw.title || "Untitled Paper",
      year: typeof raw.year === "number" ? raw.year : undefined,
      authors: authors,
      abstract: raw.abstract || "",
      venue: raw.venue || raw.journal?.name || "",
      doi: ext.DOI || undefined,
      arxiv: ext.ArXiv || undefined,
      url: url,
      citationCount: raw.citationCount || 0,
      referenceCount: raw.referenceCount || 0
    };
  }
}
