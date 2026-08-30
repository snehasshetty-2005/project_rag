import logging
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings

logger = logging.getLogger("campusconnect.database")


class MongoDB:
    client: AsyncIOMotorClient = None
    db: AsyncIOMotorDatabase = None

    @classmethod
    async def connect_db(cls):
        try:
            logger.info(f"Connecting to MongoDB at {settings.MONGODB_URI}...")
            cls.client = AsyncIOMotorClient(
                settings.MONGODB_URI,
                serverSelectionTimeoutMS=5000
            )
            cls.db = cls.client[settings.DATABASE_NAME]
            # Ping database to confirm connection
            await cls.client.admin.command('ping')
            logger.info(f"Successfully connected to MongoDB database '{settings.DATABASE_NAME}'")

            # Create Indexes
            await cls.db.users.create_index("email", unique=True)
            await cls.db.chats.create_index("user_id")
            await cls.db.messages.create_index("chat_id")
            await cls.db.documents.create_index("filename")
            await cls.db.feedback.create_index("message_id")
            await cls.db.unanswered_questions.create_index("status")
            logger.info("Database indexes ensured.")
        except Exception as e:
            logger.error(f"MongoDB connection failed: {e}")
            logger.warning("Running with limited database connectivity. Please ensure MongoDB is running or MONGODB_URI is configured.")

    @classmethod
    async def close_db(cls):
        if cls.client:
            cls.client.close()
            logger.info("MongoDB connection closed.")

    @classmethod
    def get_database(cls) -> AsyncIOMotorDatabase:
        return cls.db

    @classmethod
    def users_col(cls):
        return cls.db.users if cls.db is not None else None

    @classmethod
    def documents_col(cls):
        return cls.db.documents if cls.db is not None else None

    @classmethod
    def chats_col(cls):
        return cls.db.chats if cls.db is not None else None

    @classmethod
    def messages_col(cls):
        return cls.db.messages if cls.db is not None else None

    @classmethod
    def feedback_col(cls):
        return cls.db.feedback if cls.db is not None else None

    @classmethod
    def unanswered_questions_col(cls):
        return cls.db.unanswered_questions if cls.db is not None else None


db = MongoDB
