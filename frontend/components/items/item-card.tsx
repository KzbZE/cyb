import Link from 'next/link';
import type { Item } from '@/types';
import { formatDate, getScoreBadgeColor, getScoreLabel } from '@/lib/utils';

interface ItemCardProps {
  item: Item;
}

export function ItemCard({ item }: ItemCardProps) {
  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold text-white ${getScoreBadgeColor(item.score)}`}
            >
              {item.score} - {getScoreLabel(item.score)}
            </span>
            <span className="text-xs text-gray-500">{item.source.name}</span>
            {item.status === 'UNREAD' && (
              <span className="inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
            )}
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {item.url ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600"
              >
                {item.title}
              </a>
            ) : (
              item.title
            )}
          </h3>

          {item.description && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-2">
              {item.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>{formatDate(item.publishedAt)}</span>
            {item.tags.length > 0 && (
              <div className="flex gap-1">
                {item.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium"
                    style={{
                      backgroundColor: tag.color || '#e5e7eb',
                      color: tag.color ? '#fff' : '#000',
                    }}
                  >
                    {tag.name}
                  </span>
                ))}
                {item.tags.length > 3 && (
                  <span className="text-xs text-gray-500">
                    +{item.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
