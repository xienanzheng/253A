# Database Reference

## Current Database Structure

Your Social Planning App uses a **Key-Value Store** pattern with Supabase. The database has one main table that stores all application data.

### Table: `kv_store_a4cabd78`

This table is already created and configured by the Figma Make system.

**Columns:**
- `key` (text, PRIMARY KEY) - The unique identifier for each data record
- `value` (jsonb) - The JSON data for the record
- `created_at` (timestamptz) - When the record was created
- `updated_at` (timestamptz) - When the record was last updated

**Indexes:**
- Primary key index on `key`
- Potentially a GIN index on `value` for JSON queries

### Row Level Security (RLS)

The table has RLS policies managed by the Make system. These policies ensure:
- Authenticated users can read/write data
- Data access is controlled through the server-side Edge Function
- The Edge Function uses the SERVICE_ROLE_KEY to bypass RLS when needed

## Data Schema by Entity Type

### Users
**Key Pattern**: `user:{userId}`

**Value Structure**:
```json
{
  "id": "string (UUID from Supabase Auth)",
  "name": "string",
  "email": "string",
  "avatar": "string (URL)",
  "createdAt": "string (ISO 8601 timestamp)",
  "googleAccessToken": "string (optional)",
  "googleRefreshToken": "string (optional)",
  "googleTokenExpiry": "string (ISO 8601 timestamp, optional)",
  "googleCalendarConnected": "boolean (optional)"
}
```

**Example**:
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "John Doe",
  "email": "john@example.com",
  "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=john@example.com",
  "createdAt": "2025-01-15T10:30:00.000Z",
  "googleCalendarConnected": false
}
```

### Groups
**Key Pattern**: `group:{groupId}`

**Value Structure**:
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "members": ["string (user IDs)"],
  "avatar": "string (URL)",
  "createdAt": "string (ISO 8601 timestamp)"
}
```

**Example**:
```json
{
  "id": "group-1736936400000-abc123def",
  "name": "Weekend Warriors",
  "description": "Friends who hang out on weekends",
  "members": ["123e4567-e89b-12d3-a456-426614174000", "223e4567-e89b-12d3-a456-426614174001"],
  "avatar": "https://api.dicebear.com/7.x/identicon/svg?seed=Weekend Warriors",
  "createdAt": "2025-01-15T10:30:00.000Z"
}
```

### Events
**Key Pattern**: `event:{eventId}`

**Value Structure**:
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "date": "string (ISO 8601 timestamp)",
  "location": "string (optional)",
  "groupId": "string",
  "createdBy": "string (user ID)",
  "completed": "boolean",
  "attendees": ["string (user IDs)"],
  "createdAt": "string (ISO 8601 timestamp)"
}
```

**Example**:
```json
{
  "id": "event-1736936400000-xyz789ghi",
  "name": "Movie Night",
  "description": "Let's watch the new Marvel movie",
  "date": "2025-01-20T19:00:00.000Z",
  "location": "AMC Theater Downtown",
  "groupId": "group-1736936400000-abc123def",
  "createdBy": "123e4567-e89b-12d3-a456-426614174000",
  "completed": false,
  "attendees": ["123e4567-e89b-12d3-a456-426614174000", "223e4567-e89b-12d3-a456-426614174001"],
  "createdAt": "2025-01-15T10:30:00.000Z"
}
```

### Polls
**Key Pattern**: `poll:{pollId}`

**Value Structure**:
```json
{
  "id": "string",
  "question": "string",
  "options": [
    {
      "id": "string",
      "text": "string",
      "votes": ["string (user IDs)"],
      "metadata": {
        "type": "string (restaurant|movie|venue, optional)",
        "address": "string (optional)",
        "rating": "number (optional)",
        "imageUrl": "string (optional)"
      }
    }
  ],
  "groupId": "string",
  "eventId": "string (optional)",
  "createdBy": "string (user ID)",
  "createdAt": "string (ISO 8601 timestamp)",
  "endsAt": "string (ISO 8601 timestamp)",
  "status": "string (open|closed)"
}
```

**Example**:
```json
{
  "id": "poll-1736936400000-mno456pqr",
  "question": "Which movie should we watch?",
  "options": [
    {
      "id": "opt-poll-1736936400000-mno456pqr-0",
      "text": "Guardians of the Galaxy Vol. 3",
      "votes": ["123e4567-e89b-12d3-a456-426614174000"],
      "metadata": {
        "type": "movie",
        "rating": 8.5,
        "imageUrl": "https://image.tmdb.org/t/p/w500/example.jpg"
      }
    },
    {
      "id": "opt-poll-1736936400000-mno456pqr-1",
      "text": "Spider-Man: Across the Spider-Verse",
      "votes": ["223e4567-e89b-12d3-a456-426614174001"],
      "metadata": {
        "type": "movie",
        "rating": 9.0,
        "imageUrl": "https://image.tmdb.org/t/p/w500/example2.jpg"
      }
    }
  ],
  "groupId": "group-1736936400000-abc123def",
  "eventId": "event-1736936400000-xyz789ghi",
  "createdBy": "123e4567-e89b-12d3-a456-426614174000",
  "createdAt": "2025-01-15T10:30:00.000Z",
  "endsAt": "2025-01-22T10:30:00.000Z",
  "status": "open"
}
```

### Availability
**Key Pattern**: `availability:{eventId}:{userId}`

**Value Structure**:
```json
{
  "userId": "string",
  "eventId": "string",
  "date": "string (ISO 8601 timestamp)",
  "available": "boolean",
  "timeSlots": ["string (optional)"]
}
```

**Example**:
```json
{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "eventId": "event-1736936400000-xyz789ghi",
  "date": "2025-01-20T19:00:00.000Z",
  "available": true,
  "timeSlots": ["18:00-20:00", "20:00-22:00"]
}
```

## Query Patterns

The KV store uses prefix-based queries to retrieve related data:

### Get all users
```
getByPrefix('user:')
```

### Get all groups for a user
```
getByPrefix('group:')
// Filter in application code where members includes userId
```

### Get all events for a user
```
getByPrefix('event:')
// Filter in application code where attendees includes userId
```

### Get all polls for a group
```
getByPrefix('poll:')
// Filter in application code where groupId matches
```

### Get availability for an event
```
getByPrefix('availability:{eventId}:')
```

## Benefits of KV Store Pattern

1. **Flexibility**: No need for database migrations when adding new fields
2. **Speed**: Fast key-based lookups
3. **Simplicity**: Easy to understand and maintain
4. **Prototyping**: Perfect for rapid development and iteration
5. **JSON Support**: Native support for complex nested data structures

## Limitations to Be Aware Of

1. **Complex Queries**: Not ideal for complex relational queries across entities
2. **Indexing**: Limited indexing capabilities compared to relational tables
3. **Filtering**: Most filtering needs to happen in application code
4. **Joins**: No SQL joins; related data must be fetched separately
5. **Scale**: For very large datasets, a relational model might be more efficient

## When to Consider Migration to Relational Tables

Consider migrating to a relational schema if:
- You need complex queries with multiple JOINs
- You need advanced full-text search
- You have millions of records and performance becomes an issue
- You need strict referential integrity constraints
- You need database-level aggregations and analytics

For a prototype or MVP, the KV store pattern is excellent and sufficient for your needs!

## Backup and Data Export

To backup your data:

1. Go to Supabase Dashboard
2. Navigate to **Database** → **Backups**
3. Enable automatic backups (recommended)
4. You can also export data manually:
   - Go to **Table Editor**
   - Select `kv_store_a4cabd78`
   - Click **Export** → **CSV** or **JSON**

## Data Migration (Future)

If you ever need to migrate to a relational schema, you would:

1. Create new tables (users, groups, events, polls, availability)
2. Write a migration script to:
   - Query all records from KV store by prefix
   - Transform JSON to relational records
   - Insert into new tables
3. Update server code to use new tables
4. Test thoroughly
5. Switch over and archive KV store data

This is not needed now, but good to keep in mind for future scaling!
