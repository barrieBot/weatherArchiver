# Ingestion-Service Lamdba

Receives Packets from Web-Cam-Clients (Test-Containers) 
- and creates neccessary entries in the DB
- savaes picture to S3 bucket
- creates event for pictureService to compress picture
- (maybe checks Web-Cam-Client Identity)

