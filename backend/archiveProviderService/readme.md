# Archive-Provider Service

Service that provides the data displayed in the frontend

- Suggestions for the location-search in the frontend-app
- Supplies the information of available Dates and Time-Spans for a certain location
- Supplies the collected telemetry-data and video-url for a selected location and time-period

## Caching

- Looks up data on Redis-Cache
- On miss -> queries DB
- Updates Redis-Cache
- Sends response
