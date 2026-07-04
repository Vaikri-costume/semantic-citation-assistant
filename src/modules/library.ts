export default class LibraryManager {
  private cache: Map<string, Zotero.Item | null> = new Map();

  public clearCache(): void {
    this.cache.clear();
  }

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

    // Try arXiv match in URL and Extra fields
    if (identifiers.arxiv) {
      const arxiv = identifiers.arxiv.trim().toLowerCase();
      
      const s = new Zotero.Search();
      s.addCondition("url", "contains", arxiv);
      const ids = await s.search();
      let items = await this.filterRegularItems(ids);
      if (items.length > 0) {
        this.cache.set(cacheKey, items[0]);
        return items[0];
      }

      const sExtra = new Zotero.Search();
      sExtra.addCondition("extra", "contains", arxiv);
      const idsExtra = await sExtra.search();
      items = await this.filterRegularItems(idsExtra);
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
   * Helper to filter regular library items
   */
  private async filterRegularItems(ids: number[]): Promise<Zotero.Item[]> {
    if (!ids || ids.length === 0) return [];
    const items = await Zotero.Items.getAsync(ids);
    return items.filter((item: Zotero.Item) => {
      return (
        item &&
        item.isRegularItem()
      );
    });
  }

  /**
   * Imports an item into Zotero via DOI/arXiv search translation
   */
  public async createItemFromIdentifiers(
    identifiers: { DOI?: string; arXiv?: string }, 
    collections: number[],
    libraryID?: number
  ): Promise<Zotero.Item | null> {
    const translate = new Zotero.Translate.Search();
    translate.setIdentifier(identifiers);
    const translators = await translate.getTranslators();
    if (!translators || translators.length === 0) {
      throw new Error("No translator found for identifiers: " + JSON.stringify(identifiers));
    }
    translate.setTranslator(translators[0]);
    
    if (collections && collections.length > 0) {
      const collection = await Zotero.Collections.getAsync(collections[0]);
      if (collection) {
        translate.setCollection(collection);
      }
    }

    const win = Zotero.getActiveWindow();
    const ZoteroPane = win && (win as any).ZoteroPane;
    const finalLibraryID = typeof libraryID === "number"
      ? libraryID 
      : (ZoteroPane ? ZoteroPane.getSelectedLibraryID() : Zotero.Libraries.userLibraryID);

    const imported: Zotero.Item[] = [];
    translate.setHandler("itemDone", (translateObj: any, item: Zotero.Item) => {
      if (item) {
        imported.push(item);
      }
    });

    await translate.translate({
      libraryID: finalLibraryID,
      saveAttachments: true
    });

    if (imported.length > 0) {
      return imported[0];
    }
    return null;
  }

  /**
   * Connects two Zotero items bidirectionally inside a SQLite transaction
   */
  public async linkBidirectionalRelations(itemA: Zotero.Item, itemB: Zotero.Item): Promise<void> {
    if (!itemA || !itemB) return;
    if (itemA.libraryID !== itemB.libraryID) {
      Zotero.debug("[Semantic Citation] Cannot link items across different libraries.");
      throw new Error("Cannot link items across different libraries.");
    }
    
    const uriA = Zotero.URI.getItemURI(itemA);
    const uriB = Zotero.URI.getItemURI(itemB);

    if (itemA.relatedItems.includes(uriB) && itemB.relatedItems.includes(uriA)) {
      return;
    }

    await Zotero.DB.executeTransaction(async () => {
      itemA.addRelatedItem(itemB);
      itemB.addRelatedItem(itemA);
      await itemA.save();
      await itemB.save();
    });
  }

  /**
   * Unlinks two Zotero items bidirectionally inside a SQLite transaction
   */
  public async unlinkBidirectionalRelations(itemA: Zotero.Item, itemB: Zotero.Item): Promise<void> {
    if (!itemA || !itemB) return;
    if (itemA.libraryID !== itemB.libraryID) {
      return;
    }

    const uriA = Zotero.URI.getItemURI(itemA);
    const uriB = Zotero.URI.getItemURI(itemB);

    if (!itemA.relatedItems.includes(uriB) && !itemB.relatedItems.includes(uriA)) {
      return;
    }

    await Zotero.DB.executeTransaction(async () => {
      itemA.removeRelatedItem(itemB);
      itemB.removeRelatedItem(itemA);
      await itemA.save();
      await itemB.save();
    });
  }

  public isRelated(itemA: Zotero.Item, itemB: Zotero.Item): boolean {
    if (!itemA || !itemB) return false;
    const relations = itemA.relatedItems;
    return relations.includes(Zotero.URI.getItemURI(itemB));
  }
}
