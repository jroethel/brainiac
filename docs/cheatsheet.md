# Brainiac — Cheatsheet (LEARN-02)

*Living document — updated each phase.*

## Drizzle ORM Queries

```typescript
// Select all
db.select().from(table).all();

// Select with WHERE
db.select().from(table).where(eq(table.column, value)).get();

// Insert
db.insert(table).values({ col1: 'val1', col2: 'val2' }).run();

// Update
db.update(table).set({ col: 'newVal' }).where(eq(table.id, id)).run();

// Delete
db.delete(table).where(eq(table.id, id)).run();

// Join
db.select().from(tableA)
  .innerJoin(tableB, eq(tableA.fk, tableB.id))
  .where(eq(tableA.col, value))
  .all();
```

## tsx (TypeScript Execute)

```bash
npx tsx src/index.ts          # Run a TypeScript file directly
npx tsx --watch src/index.ts  # Watch mode (auto-restart on changes)
```

## Vitest

```bash
npx vitest run                # Run all tests once
npx vitest run tests/file.ts  # Run specific test file
npx vitest                    # Watch mode (re-runs on file changes)
npx vitest --reporter=verbose # Detailed output
```

## Zod Patterns

```typescript
// Define a schema
const UserSchema = z.object({
  name: z.string(),
  age: z.number().int().positive(),
  email: z.string().email().optional(),
});

// Validate/parse data
const user = UserSchema.parse(unknownData);  // throws on invalid
const result = UserSchema.safeParse(data);   // returns { success, data/error }

// Infer TypeScript type from schema
type User = z.infer<typeof UserSchema>;
```

## NPM Scripts (this project)

```bash
npm run dev        # Run src/index.ts with tsx
npm run build      # Compile TypeScript
npm run test       # Run vitest
npm run db:push    # Push schema changes (drizzle-kit push)
npm run db:studio  # Open Drizzle Studio (visual DB browser)
```

## SQLite Pragmas

```sql
PRAGMA journal_mode = WAL;    -- Enable write-ahead logging
PRAGMA foreign_keys = ON;     -- Enforce FK constraints (off by default!)
```
