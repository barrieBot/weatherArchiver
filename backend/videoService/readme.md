# Video-Service Lambda

Based on temporal event
- compresses new (unused) pictures of a certain client location to a video
- archives them on the S3 bucket
- adds reference to video (pre-signed url) to DB
- dsignated pictures as used
