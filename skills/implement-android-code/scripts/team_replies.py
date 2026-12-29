"""Local answer history. Each request owns its connection, even across projects."""

from contextlib import contextmanager
from datetime import datetime, timezone
import json

from vendor import peewee as pw


class Reply(pw.Model):
    revision = pw.AutoField()
    version = pw.TextField()
    choice = pw.IntegerField()
    saved = pw.TextField()
    question = pw.TextField()

    class Meta:
        table_name = "replies"


class ReplyRepository:
    def __init__(self, db, initialized):
        self.db = db
        self.initialized = initialized

    @classmethod
    @contextmanager
    def open(cls, path, *, write=False):
        mode = "rwc" if write else "ro"
        db = pw.SqliteDatabase(f"{path.as_uri()}?mode={mode}", uri=True)
        try:
            with db.connection_context():
                # Keep the table if the first vote is rejected. Never bind a
                # shared model to a request-specific database across threads.
                if write:
                    pw.SchemaManager(Reply, database=db).create_table()
                with db.atomic("IMMEDIATE" if write else "DEFERRED"):
                    # Older versions could leave an empty file after rollback.
                    yield cls(db, write or db.table_exists(Reply))
        except pw.PeeweeException as error:
            raise OSError(f"Could not open or update the replies database. {error}") from error

    def latest(self, versions):
        """Read the last decision per active question in bounded batches."""
        answers = {}
        if not self.initialized:
            return answers
        # Older SQLite builds allow only 999 parameters per statement.
        for batch in pw.chunked(versions, 500):
            revisions = (Reply.select(pw.fn.MAX(Reply.revision))
                         .where(Reply.version.in_(batch))
                         .group_by(Reply.version))
            query = (Reply.select(Reply.version, Reply.revision, Reply.choice, Reply.saved)
                     .where(Reply.revision.in_(revisions)))
            for row in query.execute(self.db):
                answers[row.version] = {"revision": row.revision, "choice": row.choice, "at": row.saved}
        return answers

    def append(self, question, choice):
        Reply.insert(
            version=question["version"],
            choice=choice,
            saved=datetime.now(timezone.utc).isoformat(timespec="seconds"),
            question=json.dumps(question, ensure_ascii=False),
        ).execute(self.db)
