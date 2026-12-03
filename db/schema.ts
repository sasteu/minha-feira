import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const maxFeed=sqliteTable('max_feed',{
 id:integer('id').primaryKey(),
 payload:text('payload').notNull().default('[]'),
 updatedAt:text('updated_at'),
 requestedAt:text('requested_at'),
 checkedAt:text('checked_at'),
});
