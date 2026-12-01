# Evaluation Matrix – Semester Project

Course: Serverless Computing (SERVL-S5) · Project: The Weather Archive
Source: `Evaluation_Matrix_Semester_Project.png` (transcribed)

| Nr. | Criterion (User Story / Deliverable) | Max. Points |
|----:|--------------------------------------|------------:|
| 1 | As a user I want to navigate to "The Weather Archive" application in the browser and see a logo and a search bar with a button. (similar to the Google Homepage) | 1 |
| 2 | As a user I want to type into the search bar and to retrieve autocomplete results (topics e.g. cities) in a list. | 1 |
| 3 | As a user I am only able to choose topics (e.g. cities) from the autocomplete. | 1 |
| 4 | As a user I want to retrieve an error message when I am searching for a topic that is not in the autocomplete list. | 1 |
| 5 | As a user I want to be taken to a new site when I select a valid topic from the autocomplete and click on the search button. | 1 |
| 6 | As a user I want to see a heading (topic, e.g. Vienna), a video (a compilation of the time period), a plot of the metadata (temperature, humidity, air pressure – of that time period), a date-picker, and a slider to select the hour of the day on the new page. | 1 |
| 7 | As a user I am only able to select dates that are available. | 1 |
| 8 | As a user I am only able to select hours that are available for the selected date. | 1 |
| 9 | As a user I want to see the logo of "The Weather Archive" on the new page so that I can navigate back to the homepage when I click on it. | 1 |
| 10 | As a user I want to receive good (human readable) error messages when something goes wrong. | 1 |
| 11 | As a web cam I want to be able to communicate via a RESTful interface to POST data (an image, the topic, and metadata) to the API. | 1 |
| 12 | As a web cam I want to use an API key when communicating with the API to ensure only authenticated users can POST data. | 1 |
| 13 | As a web cam I want to receive good error codes when something goes wrong. | 1 |
| 14 | As API I want to be able to store an image in an object storage. | 1 |
| 15 | As API I want to be able to store data (image location, topic, timestamps, metadata) in a database. | 1 |
| 16 | As API I want to be able to retrieve the data from the database. | 1 |
| 17 | As API I want to be able to retrieve data from the S3 Bucket. | 1 |
| 18 | As API I want to be able to store data in the Redis Cache. | 1 |
| 19 | As API I want to be able to store data in the Redis Cache. | 1 |
| 20 | As API I will not access the DB if the requested topic and time period is already in the Redis cache. | 1 |
| 21 | As API I will return the cached results if the requested topic and time period is already in the Redis cache. | 1 |
| 22 | As PictureService I want to get notified when a new entry was made to the database (e.g. image location). | 1 |
| 23 | As PictureService I want to be able to retrieve data from the S3 Bucket via the API. | 1 |
| 24 | As PictureService I want to be able to store data in the S3 Bucket via the API. | 1 |
| 25 | As PictureService I want to be able to resize an image (compress). | 1 |
| 26 | As VideoService I want to be scheduled for a specific time period. | 1 |
| 27 | As VideoService I want to be able to read the database via the API. | 1 |
| 28 | As VideoService I want to be able to create a video based on the images of that topic (that were sent from the webcam). | 1 |
| 29 | As VideoService I will only create a video per time period (so a picture that was already used in a past video will not be used for the new schedule). | 1 |
| 30 | As VideoService I want to be able to store a video in a S3 Bucket via the API. | 1 |
| 31 | Documentation (Arc42 template) | 4 |
| 32 | Video presentation | 6 |
| 33 | Code Quality | 5 |
| 34 | HAND IN: Arc42 Template | 3 |
| 35 | HAND IN: Frontend Draft | 2 |
|  | **Total** | **50** |

## Notes

- The "achieved points" column of the original sheet is omitted; it is an empty scoring column in the source.
- Rows 18 and 19 are identical in the source (both "store data in the Redis Cache").
- Row 22 is a duplicate of row 21 in the source image; the text above uses the wording from the project specification (`semester_project_serverless_computing_and_FAQs_2024.pdf`), where the story is "PictureService gets notified when a new entry was made to the database". This keeps rows 23–30 aligned with spec stories 23–30.
- User stories 1–30 are worth 1 point each (30 points), deliverables 31–35 are worth 20 points.
