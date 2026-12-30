import {integer,sqliteTable,text} from "drizzle-orm/sqlite-core";
export const menus=sqliteTable('menus',{
  id:integer('id').primaryKey(),version:integer('version').notNull(),
  data:text('data').notNull(),publishedAt:text('published_at').notNull()
});
