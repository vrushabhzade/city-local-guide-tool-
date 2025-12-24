import { CulturalContentModel, CulturalContentDocument } from '../../models/CulturalContent';
import { CulturalContent, CulturalContentType } from '../../../../shared/src/types/Cultural';
import { FilterQuery } from 'mongoose';

export interface CulturalContentFilter {
  region?: string;
  type?: CulturalContentType;
  tags?: string[];
  seasonality?: string;
  searchQuery?: string;
}

export interface CulturalContentCreateData {
  region: string;
  type: CulturalContentType;
  title: string;
  description: string;
  culturalContext: string;
  practicalGuidance: string[];
  dosDonts: {
    dos: string[];
    donts: string[];
  };
  seasonality: string;
  communityRelevance: string[];
  tags: string[];
}

export class CulturalContentRepository {
  /**
   * Create new cultural content
   */
  async create(data: CulturalContentCreateData): Promise<CulturalContent> {
    const content = new CulturalContentModel(data);
    const saved = await content.save();
    return this.documentToType(saved);
  }

  /**
   * Find cultural content by ID
   */
  async findById(id: string): Promise<CulturalContent | null> {
    const content = await CulturalContentModel.findById(id);
    return content ? this.documentToType(content) : null;
  }

  /**
   * Find all cultural content with optional filtering
   */
  async findAll(filter: CulturalContentFilter = {}): Promise<CulturalContent[]> {
    const query = this.buildFilterQuery(filter);
    
    let mongoQuery = CulturalContentModel.find(query);

    // Handle text search separately
    if (filter.searchQuery) {
      mongoQuery = CulturalContentModel.find({
        $text: { $search: filter.searchQuery }
      }, {
        score: { $meta: 'textScore' }
      }).sort({ score: { $meta: 'textScore' } });
    } else {
      mongoQuery = mongoQuery.sort({ createdAt: -1 });
    }

    const contents = await mongoQuery.exec();
    return contents.map(content => this.documentToType(content));
  }

  /**
   * Find cultural content by region
   */
  async findByRegion(region: string): Promise<CulturalContent[]> {
    const contents = await CulturalContentModel.find({ 
      region: new RegExp(region, 'i') 
    }).sort({ createdAt: -1 });
    return contents.map(content => this.documentToType(content));
  }

  /**
   * Find cultural content by type
   */
  async findByType(type: CulturalContentType): Promise<CulturalContent[]> {
    const contents = await CulturalContentModel.find({ type }).sort({ title: 1 });
    return contents.map(content => this.documentToType(content));
  }

  /**
   * Find cultural content by tags
   */
  async findByTags(tags: string[]): Promise<CulturalContent[]> {
    const contents = await CulturalContentModel.find({ 
      tags: { $in: tags } 
    }).sort({ createdAt: -1 });
    return contents.map(content => this.documentToType(content));
  }

  /**
   * Search cultural content by text with options
   */
  async searchContent(query: string, options: { type?: string[]; limit?: number } = {}): Promise<CulturalContentDocument[]> {
    const searchQuery: FilterQuery<CulturalContentDocument> = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { culturalContext: { $regex: query, $options: 'i' } },
        { tags: { $regex: query, $options: 'i' } }
      ]
    };

    if (options.type && options.type.length > 0) {
      searchQuery.type = { $in: options.type };
    }

    return await CulturalContentModel.find(searchQuery)
      .limit(options.limit || 10)
      .sort({ title: 1 });
  }

  /**
   * Find seasonal cultural content
   */
  async findSeasonal(season: string): Promise<CulturalContent[]> {
    const contents = await CulturalContentModel.find({
      seasonality: new RegExp(season, 'i')
    }).sort({ title: 1 });
    return contents.map(content => this.documentToType(content));
  }

  /**
   * Update cultural content
   */
  async update(id: string, data: Partial<CulturalContentCreateData>): Promise<CulturalContent | null> {
    const content = await CulturalContentModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    return content ? this.documentToType(content) : null;
  }

  /**
   * Delete cultural content
   */
  async delete(id: string): Promise<boolean> {
    const result = await CulturalContentModel.findByIdAndDelete(id);
    return !!result;
  }

  /**
   * Add tag to cultural content
   */
  async addTag(id: string, tag: string): Promise<CulturalContent | null> {
    const content = await CulturalContentModel.findById(id);
    if (!content) return null;
    
    if (!content.tags.includes(tag)) {
      content.tags.push(tag);
      await content.save();
    }
    return this.documentToType(content);
  }

  /**
   * Remove tag from cultural content
   */
  async removeTag(id: string, tag: string): Promise<CulturalContent | null> {
    const content = await CulturalContentModel.findById(id);
    if (!content) return null;
    
    content.tags = content.tags.filter((t: string) => t !== tag);
    await content.save();
    return this.documentToType(content);
  }

  /**
   * Get cultural traditions for a region
   */
  async getTraditions(region: string): Promise<CulturalContent[]> {
    return this.findAll({ region, type: 'tradition' });
  }

  /**
   * Get festivals for a region
   */
  async getFestivals(region: string): Promise<CulturalContent[]> {
    return this.findAll({ region, type: 'festival' });
  }

  /**
   * Get etiquette guidelines for a region
   */
  async getEtiquette(region: string): Promise<CulturalContent[]> {
    return this.findAll({ region, type: 'etiquette' });
  }

  /**
   * Get religious information for a region
   */
  async getReligiousInfo(region: string): Promise<CulturalContent[]> {
    return this.findAll({ region, type: 'religious' });
  }

  /**
   * Get social norms and etiquette data
   */
  async getSocialNorms(region?: string): Promise<CulturalContent[]> {
    const filter: CulturalContentFilter = { type: 'etiquette' };
    if (region) {
      filter.region = region;
    }
    return this.findAll(filter);
  }

  /**
   * Build MongoDB filter query from filter object
   */
  private buildFilterQuery(filter: CulturalContentFilter): FilterQuery<CulturalContentDocument> {
    const query: FilterQuery<CulturalContentDocument> = {};

    if (filter.region) {
      query.region = new RegExp(filter.region, 'i');
    }

    if (filter.type) {
      query.type = filter.type;
    }

    if (filter.tags && filter.tags.length > 0) {
      query.tags = { $in: filter.tags };
    }

    if (filter.seasonality) {
      query.seasonality = new RegExp(filter.seasonality, 'i');
    }

    return query;
  }

  /**
   * Convert Mongoose document to TypeScript type
   */
  private documentToType(doc: CulturalContentDocument): CulturalContent {
    return {
      _id: doc._id.toString(),
      region: doc.region,
      type: doc.type,
      title: doc.title,
      description: doc.description,
      culturalContext: doc.culturalContext,
      practicalGuidance: doc.practicalGuidance,
      dosDonts: doc.dosDonts,
      seasonality: doc.seasonality,
      communityRelevance: doc.communityRelevance,
      tags: doc.tags,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt
    };
  }
}