
export default class Requests {
  /**
   * Record api response
   */
  public cache: { [key: string]: any } = {};
  private cacheKeys: string[] = [];

  public clearCache(): void {
    this.cache = {};
    this.cacheKeys = [];
  }

  async get(url: string, responseType: string = "json", headers: object = {}) {
    const k = JSON.stringify({ method: "GET", url, headers });
    if (this.cache[k]) {
      return this.cache[k];
    }
    let res = await Zotero.HTTP.request(
      "GET",
      url,
      {
        responseType: responseType,
        headers,
        credentials: "include",
        timeout: 10000
      } as any
    );
    if (res.status == 200) {
      if (this.cacheKeys.length >= 200) {
        const oldest = this.cacheKeys.shift();
        if (oldest) delete this.cache[oldest];
      }
      this.cacheKeys.push(k);
      this.cache[k] = res.response;
      return res.response;
    } else {
      ztoolkit.log(`get ${url} error`, res);
      throw new Error(`GET request failed with status ${res.status}`);
    }
  }

  async post(url: string, body: object = {}, responseType: string = "json", headers: object = {}) {
    const k = JSON.stringify({ method: "POST", url, body, headers });
    if (this.cache[k]) {
      return this.cache[k];
    }
    
    const requestHeaders = Object.assign(
      { "Content-Type": "application/json" },
      headers
    );

    let res = await Zotero.HTTP.request(
      "POST",
      url,
      {
        responseType: responseType,
        headers: requestHeaders,
        body: JSON.stringify(body),
        credentials: "include",
        timeout: 10000
      } as any
    );
    if (res.status == 200) {
      if (this.cacheKeys.length >= 200) {
        const oldest = this.cacheKeys.shift();
        if (oldest) delete this.cache[oldest];
      }
      this.cacheKeys.push(k);
      this.cache[k] = res.response;
      return res.response;
    } else {
      ztoolkit.log(`post ${url} error`, res);
      throw new Error(`POST request failed with status ${res.status}`);
    }
  }
}