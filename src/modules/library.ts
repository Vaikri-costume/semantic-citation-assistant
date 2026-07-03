export default class LibraryManager {
  private cache: Map<string, Zotero.Item | null> = new Map();

  /**
   * Search Zotero library for an item matching DOI, arXiv, or title
   */
  public async searchLibraryItem(identifiers: { doi?: string; arxiv?: string; title?: string }): Promise<Zotero.Item | null> {
    const cacheKey = JSON.stringify(identifiers);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey) || null;
    }

    // Try DOI match
    if (identifiers.doi) {
      const doi = identifiers.doi.trim().toLowerCase();
      const s = new Zotero.Search();
      s.addCondition("DOI", "is", doi);
      const ids = await s.search();
      const items = await this.filterRegularItems(ids);
      if (items.length > 0) {
        this.cache.set(cacheKey, items[0]);
        return items[0];
      }
    }

    // Try arXiv match in URL
    if (identifiers.arxiv) {
      const arxiv = identifiers.arxiv.trim().toLowerCase();
      const s = new Zotero.Search();
      s.addCondition("url", "contains", arxiv);
      const ids = await s.search();
      const items = await this.filterRegularItems(ids);
      if (items.length > 0) {
        this.cache.set(cacheKey, items[0]);
        return items[0];
      }
    }

    // Try exact title search
    if (identifiers.title && identifiers.title.trim().length > 5) {
      const title = identifiers.title.trim().toLowerCase();
      const s = new Zotero.Search();
      s.addCondition("title", "is", title);
      const ids = await s.search();
      let items = await this.filterRegularItems(ids);
      if (items.length > 0) {
        this.cache.set(cacheKey, items[0]);
        return items[0];
      }

      // Try substring match as fallback
      const s2 = new Zotero.Search();
      s2.addCondition("title", "contains", title);
      const ids2 = await s2.search();
      items = await this.filterRegularItems(ids2);
      if (items.length > 0) {
        this.cache.set(cacheKey, items[0]);
        return items[0];
      }
    }

    this.cache.set(cacheKey, null);
    return null;
  }

  /**
   * Helper to filter out attachments, notes, and keep regular library items
   */
  private async filterRegularItems(ids: number[]): Promise<Zotero.Item[]> {
    if (!ids || ids.length === 0) return [];
    const items = await Zotero.Items.getAsync(ids);
    return items.filter((item: Zotero.Item) => {
      return (
        item &&
        !item.itemType.startsWith("attachment") &&
        item.itemType !== "note" &&
        item.isRegularItem()
      );
    });
  }

  /**
   * Imports an item into Zotero via DOI/arXiv search translation
   */
  public async createItemFromIdentifiers(identifiers: { DOI?: string; arXiv?: string }, collections: number[]): Promise<Zotero.Item | null> {
    const translate = new Zotero.Translate.Search();
    translate.setIdentifier(identifiers);
    const translators = await translate.getTranslators();
    if (!translators || translators.length === 0) {
      throw new Error("No translator found for identifiers: " + JSON.stringify(identifiers));
    }
    translate.setTranslator(translators);
    
    if (collections && collections.length > 0) {
      const collection = await Zotero.Collections.getAsync(collections[0]);
      if (collection) {
        translate.setCollection(collection);
      }
    }

    const win = Zotero.getActiveWindow();
    const ZoteroPane = (win as any)?.ZoteroPane;
    const libraryID = ZoteroPane ? ZoteroPane.getSelectedLibraryID() : 1;

    const imported: Zotero.Item[] = [];
    translate.setHandler("itemDone", (translateObj: any, item: Zotero.Item) => {
      imported.push(item);
    });

    await translate.translate({
      libraryID,
      saveAttachments: true
    });

    if (imported.length > 0) {
      return imported[0];
    }
    return null;
  }

  /**
   * Connects two Zotero items bidirectionally
   */
  public async linkBidirectionalRelations(itemA: Zotero.Item, itemB: Zotero.Item): Promise<void> {
    if (!itemA || !itemB) return;
    
    itemA.addRelatedItem(itemB);
    itemB.addRelatedItem(itemA);

    await itemA.saveTx();
    await itemB.saveTx();
  }

  /**
   * Unlinks two Zotero items bidirectionally
   */
  public async unlinkBidirectionalRelations(itemA: Zotero.Item, itemB: Zotero.Item): Promise<void> {
    if (!itemA || !itemB) return;

    itemA.removeRelatedItem(itemB);
    itemB.removeRelatedItem(itemA);

    await itemA.saveTx();
    await itemB.saveTx();
  }

  public isRelated(itemA: Zotero.Item, itemB: Zotero.Item): boolean {
    if (!itemA || !itemB) return false;
    const relations = itemA.relatedItems;
    return relations.includes(Zotero.URI.getItemURI(itemB));
  }

  /**
   * Helper to integrate with Jasminum plugin for Chinese metadata extraction
   */
  public async createItemByJasminum(title: string, cnkiURL: string): Promise<Zotero.Item | null> {
    // @ts-ignore
    if (typeof Zotero.Jasminum === "undefined") {
      throw new Error("Jasminum plugin is not installed.");
    }
    
    // @ts-ignore
    const Jasminum = Zotero.Jasminum;
    const articleId = Jasminum.Scrape.getIDFromURL(cnkiURL);
    const postData = Jasminum.Scrape.createRefPostData([articleId]);
    const refText = await Jasminum.Scrape.getRefText(postData);
    const win = Zotero.getActiveWindow();
    const ZoteroPane = (win as any)?.ZoteroPane;
    const libraryID = ZoteroPane ? ZoteroPane.getSelectedLibraryID() : 1;

    const items = await Jasminum.Utils.trans2Items(refText, libraryID);
    if (items && items.length > 0) {
      const item = items[0];
      item.setField("url", cnkiURL);
      await item.saveTx();
      return item;
    }
    return null;
  }
}
