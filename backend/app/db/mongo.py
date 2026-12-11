from app.core.config import get_settings

_client = None


def get_db():
    """Returns the database. Also used as a FastAPI dependency."""
    global _client
    s = get_settings()
    if _client is None:
        if s.use_mock_db:
            from mongomock_motor import AsyncMongoMockClient
            _client = AsyncMongoMockClient()
        else:
            from motor.motor_asyncio import AsyncIOMotorClient
            _client = AsyncIOMotorClient(s.mongodb_uri, serverSelectionTimeoutMS=5000)
    return _client[s.db_name]


async def ensure_indexes(db):
    await db.users.create_index("email", unique=True)
    await db.schemes.create_index("id", unique=True)
    await db.schemes.create_index("category")
    await db.categories.create_index("key", unique=True)
    await db.saved_schemes.create_index([("user_id", 1), ("scheme_id", 1)], unique=True)
