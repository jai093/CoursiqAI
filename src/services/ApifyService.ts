const APIFY_TOKEN = 'apify_api_IM0ftkUQuPTaDiJm18SwxJdh4xqyOG0OPQFl';

export type ScrapedCourse = {
  title: string;
  url: string;
  rating?: number;
  price?: string;
  isFree: boolean;
  provider: string;
  instructor?: string;
};

class ApifyService {
  private static baseUrl = 'https://api.apify.com/v2';

  /**
   * Triggers a scraper run on Apify
   * @param actorId The ID of the actor (e.g., 'natanielsantos/udemy-courses-scraper')
   * @param input Input configuration for the actor
   */
  static async startScraper(actorId: string, input: any) {
    try {
      const response = await fetch(`${this.baseUrl}/acts/${actorId.replace('/', '~')}/runs?token=${APIFY_TOKEN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        let message = errorData.error?.message || 'Failed to start scraper';
        
        // Handle "actor-is-not-rented" specifically
        if (errorData.error?.type === 'actor-is-not-rented') {
          message = `Rental Required: The targeted Apify actor (Udemy Scraper) requires a paid rental. Please ensure the actor is rented in your Apify account or try a free community actor ID.`;
        }
        
        throw new Error(message);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Apify Error:', error);
      throw error;
    }
  }

  /**
   * Fetches results from a completed Apify dataset
   * @param datasetId The ID of the dataset where results are stored
   */
  static async getDatasetResults(datasetId: string): Promise<any[]> {
    try {
      const response = await fetch(`${this.baseUrl}/datasets/${datasetId}/items?token=${APIFY_TOKEN}`);
      if (!response.ok) throw new Error('Failed to fetch results');
      return await response.json();
    } catch (error) {
      console.error('Apify Fetch Error:', error);
      throw error;
    }
  }

  /**
   * Scrapes free courses from a specific platform using Google Search Scraper
   * Targeting: skillshop.withgoogle.com (Google), aws.training (AWS), learn.microsoft.com (Azure)
   */
  static async scrapeFreePlatform(platform: 'google' | 'aws' | 'azure', keyword: string) {
    const domains = {
      google: 'skillshop.withgoogle.com',
      aws: 'explore.skillbuilder.aws',
      azure: 'learn.microsoft.com'
    };
    
    const actorId = 'apify/google-search-scraper';
    const input = {
      queries: `site:${domains[platform]} free ${keyword} course`,
      maxPagesPerQuery: 1,
      resultsPerPage: 10,
      mobileResults: false,
      includeUnfilteredResults: false,
      saveHtml: false,
      saveHtmlToKeyValueStore: false
    };
    
    return this.startScraper(actorId, input);
  }

  /**
   * Maps Google Search results to our ScrapedCourse format
   */
  static mapGoogleSearchResults(results: any[], platform: string): ScrapedCourse[] {
    // google-search-scraper returns results in organicResults
    const items = results[0]?.organicResults || [];
    return items.map((item: any) => ({
      title: item.title,
      url: item.url,
      isFree: true, // Specifically searched for free courses
      provider: platform.charAt(0).toUpperCase() + platform.slice(1),
      description: item.description
    }));
  }
}

export default ApifyService;
