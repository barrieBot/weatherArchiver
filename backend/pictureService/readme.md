# Picture-Service Lambda

Awaits picture-added event (from ingest-Servie)
- fetches picutre from bucket, compresses and saves them to the Bucket
- adds a reference to the picture in the DB
