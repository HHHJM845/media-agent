import { ContentItem, ContentStatus } from './content';

export type ContentStatusFilter = ContentStatus | 'all';
export type ContentSort = 'newest' | 'oldest' | 'title';

export interface ContentQuery {
  query: string;
  status: ContentStatusFilter;
  sort: ContentSort;
}

export interface ContentStats {
  total: number;
  published: number;
  waiting: number;
  generating: number;
  draft: number;
}

export function filterAndSortContents(contents: ContentItem[], query: ContentQuery): ContentItem[] {
  const normalizedQuery = query.query.trim().toLowerCase();

  return contents
    .filter((content) => {
      const matchesStatus = query.status === 'all' || content.status === query.status;
      const searchable = `${content.id} ${content.title} ${content.topic}`.toLowerCase();
      const matchesQuery = normalizedQuery.length === 0 || searchable.includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    })
    .sort((left, right) => {
      if (query.sort === 'title') {
        return (left.title || left.topic).localeCompare(right.title || right.topic, 'zh-Hans-CN');
      }

      const leftTime = new Date(left.created_at).getTime();
      const rightTime = new Date(right.created_at).getTime();

      return query.sort === 'oldest' ? leftTime - rightTime : rightTime - leftTime;
    });
}

export function getContentStats(contents: ContentItem[]): ContentStats {
  return {
    total: contents.length,
    published: contents.filter((content) => content.status === 'published').length,
    waiting: contents.filter((content) => (
      content.status === 'pending_review' || content.status === 'pending_publish'
    )).length,
    generating: contents.filter((content) => content.status === 'generating_images').length,
    draft: contents.filter((content) => content.status === 'draft').length,
  };
}
