# The Weather Archive

## Semester Project Specification

Course: Serverless Computing (SERVL-S5)

Source: [Original PDF](semester_project_serverless_computing_and_FAQs_2024.pdf), FH Technikum Wien, www.technikum-wien.at.

> Transcription of all six PDF pages. Layout, line wrapping, and list formatting have been adapted to Markdown; requirements and original wording are retained. Image descriptions are editorial additions, not additional requirements. The cover is represented as text only. Repeated decorative page logos and page numbers are omitted. The three embedded illustrations are extracted at their original resolution.

## Context and Motivation

<!-- Source: PDF page 2 -->

Your agency was hired by an Austrian company to create a new web application. This web application (the weather archive) will be used to display historical weather data. The company installed webcams in every major city in Europe. Including Vienna, Berlin, Paris and London. Instead of streaming the data live, these webcams will take pictures once every 5 minutes. This weather data will be used as a weather data archive with visuals. The goal is to have an API that can retrieve pictures (from the webcams, e.g. a picture of a location within a city), a topic (the cities, e.g. Vienna, Berlin, Paris, London, …) and metadata about those topics (the weather data, e.g. temperature, humidity, air pressure, timestamp …). The pictures from the webcam are in high resolution and should be compressed to a smaller size. The web app should be able to display a video (that combines all the pictures) and a plot with average values of the weather data (it should generate average values per hour).

## Technical Specifications

The project should use the following technologies:

- Amazon Web Services
  - S3 Bucket – for the images
  - RDS Postgres – for data storage
  - Lambda’s – where possible
- Redis Cloud
  - Redis – for cache

![Architecture overview: a browser user accesses the HTML/JS/CSS frontend; the frontend and two webcams call an APIService made of multiple Lambdas. The APIService connects to S3 object storage, a Postgres database, and a Redis Cloud cache. A new database entry triggers PictureService; VideoService has a time-based event connection to APIService. See the textual diagram description below and the FAQ clarification about triggers.](images/semester_project_2024/architecture.png)

<!--
Architecture image — machine-readable reconstruction description

This section describes the diagram as drawn, rather than prescribing additional implementation choices.

#### Reconstruction conventions and drawing style

- **Source canvas:** 1688 × 774 pixels, white background. Origin `(0, 0)` is the top-left corner; x increases rightward, y downward. All coordinates below refer to the unscaled source image. Bounding boxes use `(x, y, width, height)`; path points use `(x, y)`.
- **Accuracy:** Geometry is visually transcribed to approximately ±5 pixels, not extracted from original vector objects. Colors, fonts, and cloud contours are approximate. This is a reconstruction specification for the visible content and layout, not a promise of pixel-identical raster reproduction.
- **Style:** UML-like component/deployment sketch, thin medium-gray outlines (approximately `#777777`, 1–1.5 px), nearly white/light-gray node fills (approximately `#F0F0F0`), black/dark-gray text. No shadows, gradients, or colored AWS product icons. Most text resembles Arial or a similar sans-serif font, around 18–20 px. Stereotypes appear in italic guillemets `«…»`; component names below them are regular weight. Small connection labels are about 16 px.
- **Layer order:** white canvas → cloud outlines → arrows → opaque node shapes and note labels → actor strokes and text. Lines disappear behind opaque nodes. Cloud outlines can pass behind actor labels and connection lines; this is part of the rough sketch, not an extra relationship.

#### Boundaries, shapes, positions, and exact visible labels

| ID | Shape and approximate bounding box | Text and placement |
| --- | --- | --- |
| `aws` | Large irregular closed cloud, approximately `(162, 26, 1508, 486)` | Contains the six AWS nodes. No solid background color; outline only. Its lower edge runs behind/near the webcams and below the API/frontend/video boxes. |
| `aws-label` | Pale-yellow folded-corner note `(241, 185, 204, 32)`; fold at upper right, about 13 px | `Amazon Web Services`, one line, left aligned with about 8 px inset, vertically centered, approximately 17 px. |
| `frontend` | Rectangular UML component `(207, 363, 274, 77)` | Centered two-line text: italic `«HTML, JS, CSS»` around y=397; `FrontendWebApplication` around y=418. Small UML component glyph at the upper right. |
| `api` | Rectangular UML component `(599, 363, 225, 77)` | Centered two-line text: italic `«Multiple Lambdas»` around y=397; `APIService` around y=418. Small component glyph at the upper right. |
| `s3` | Cylinder `(1055, 126, 157, 77)` | Top ellipse approximately `(1055, 126, 157, 25)`; vertical sides from its midpoint to y≈190 and curved bottom. Centered text: italic `«S3»`, then `ObjectStorage`. |
| `db` | Cylinder `(1072, 245, 122, 78)` | Top ellipse approximately `(1072, 245, 122, 25)`; same cylinder construction as S3. Centered text: italic `«Postgres»`, then `Database`. |
| `picture` | Rectangular UML component `(1435, 124, 180, 77)` | Centered text: italic `«Lambda»`, then `PictureService`; component glyph at upper right. |
| `video` | Rectangular UML component `(1051, 366, 165, 77)` | Centered text: italic `«Lambda»`, then `VideoService`; component glyph at upper right. |
| `redis-cloud` | Smaller irregular closed cloud, approximately `(1049, 491, 166, 203)` | Separate from AWS, below the video component. Its upper scallops nearly touch/overlap the AWS lower boundary. |
| `redis-label` | Pale-yellow folded-corner note `(1073, 514, 120, 32)` | `Redis Cloud`, one line, left aligned with about 7 px inset; fold at upper right. |
| `cache` | Rectangular UML component `(1073, 589, 120, 76)` | Centered text: italic `«Redis»`, then `Cache`; component glyph at upper right. |
| `user` | Stick figure with head circle centered `(53, 374)`, radius≈10; torso to `(53, 416)`, arms `(36, 394)`–`(70, 394)`, legs to `(36, 437)` and `(70, 437)` | Italic `«Human»` centered near `(53, 354)`; `User` centered near `(53, 449)`. Entire actor lies left of AWS. |
| `webcam` | Stick figure with head centered `(343, 515)`, radius≈10; torso to `(343, 557)`, arms `(327, 534)`–`(360, 534)`, legs to `(327, 577)` and `(360, 577)` | Italic `«Technology»` centered near `(343, 494)`; `Webcam` centered near `(343, 589)`. Below the frontend, outside the cloud despite nearby boundary curves. |
| `webcam2` | Stick figure with head centered `(343, 672)`, radius≈10; torso to `(343, 714)`, arms `(327, 692)`–`(360, 692)`, legs to `(327, 734)` and `(360, 734)` | Italic `«Technology»` centered near `(343, 650)`; `Webcam2` centered near `(343, 746)`. Vertically aligned with Webcam, about 157 px below it. |

**UML component glyph:** Each component rectangle has a tiny outlined component symbol, roughly 20 × 13 px, about 6 px from the upper-right corner: one larger rectangle with two small tabs protruding from its left edge. Cylinders and actor figures have no such glyph.

**Cloud contour reconstruction:** Use continuous 1–1.5 px gray, unfilled, smooth scalloped curves, not a rectangle, dashed grouping, or an ellipse. For AWS, a useful clockwise contour guide is: left upper notch `(220, 74)` → rounded lobes along the top through `(270, 38)`, `(310, 70)`, `(370, 36)`, `(421, 76)`, `(480, 36)`, `(530, 76)`, `(591, 35)`, `(644, 72)`, `(699, 29)`, `(747, 75)`, `(805, 33)`, `(850, 73)`, `(914, 27)`, `(958, 75)`, `(1017, 33)`, `(1068, 77)`, `(1120, 33)`, `(1172, 77)`, `(1225, 39)`, `(1277, 80)`, `(1334, 45)`, `(1384, 84)`, `(1440, 49)`, `(1490, 91)`, `(1545, 53)`, `(1596, 94)` → right-side lobes through `(1668, 136)`, `(1642, 177)`, `(1668, 220)`, `(1642, 264)`, `(1665, 314)`, `(1630, 365)`, `(1659, 411)`, `(1618, 474)` → bottom scallops back toward the left through `(1551, 509)`, `(1496, 468)`, `(1444, 507)`, `(1394, 464)`, `(1342, 504)`, `(1295, 458)`, `(1234, 501)`, `(1189, 466)`, `(1147, 505)`, `(1115, 469)`, `(1068, 504)`, `(1021, 463)`, `(970, 504)`, `(920, 466)`, `(866, 512)`, `(817, 474)`, `(763, 508)`, `(712, 464)`, `(656, 507)`, `(604, 470)`, `(550, 504)`, `(507, 468)`, `(450, 503)`, `(413, 468)`, `(362, 502)`, `(313, 474)`, `(257, 507)`, `(203, 450)` → left-edge rounded lobes through `(166, 414)`, `(205, 368)`, `(166, 326)`, `(205, 276)`, `(166, 231)`, `(198, 180)`, `(164, 129)` → close at `(220, 74)`. These are contour landmarks for drawing smooth lobes, not a straight-line polygon or an exact Bézier path. Redis uses much smaller, closely spaced lobes, about 10–20 px wide, around its bounding box; its two rectangular elements remain inside.

#### Edge geometry and label placement

All edges are solid thin gray lines with a single open/V-shaped arrowhead at the **target**, approximately 10–14 px long. There are no reverse arrowheads, dashed lines, edge numbers, or junction dots. Positions below are approximate; do not infer new edges from crossings.

| Source → target | Route in source coordinates | Visible edge label |
| --- | --- | --- |
| `user` → `frontend` | Straight horizontal `(95, 401)` → `(207, 401)` | `GET`, centered near `(150, 392)`, above line. |
| `frontend` → `api` | Straight horizontal `(481, 401)` → `(599, 401)` | `GET`, centered near `(539, 392)`, above line. |
| `webcam` → `api` | Straight rising diagonal `(405, 518)` → `(608, 441)` at the API lower-left edge | `POST`, centered near `(538, 450)`, above the diagonal. |
| `webcam2` → `api` | Smooth rising curve `(405, 667)` → `(675, 440)`; an approximate cubic Bézier uses controls `(498, 619)` and `(608, 508)` | `POST`, centered near `(539, 544)`, to the left/above the curve. |
| `api` → `s3` | Straight rising diagonal `(780, 363)` → `(1064, 202)` | No label. |
| `api` → `db` | Straight rising diagonal `(824, 370)` → `(1073, 300)` | No label. |
| `db` → `picture` | Straight rising diagonal `(1194, 266)` → `(1435, 191)` | `Event (New Entry)`, centered near `(1324, 194)`, above line. |
| `picture` → `api` | Large upper arc: starts near `(1435, 128)`, arches leftward through the free area above S3, terminates with arrowhead at `(740, 363)` on API top edge. Approximate cubic Bézier: start `(1435, 128)`, controls `(1110, -16)` and `(970, 167)`, end `(740, 363)` | No label. This is one continuous edge, not a boundary or an S3 connection. |
| `video` → `api` | Almost horizontal, from `(1051, 405)` → `(824, 402)` | `Event (Timebased)`, centered near `(937, 392)`, above line. |
| `api` → `cache` | Straight descending diagonal `(784, 440)` → `(1073, 595)` | `GET`, centered near `(936, 476)`, just above the line near the AWS lower boundary. |

**Completeness:** There are exactly three actor figures, six AWS nodes, one Redis node, two cloud boundaries, two provider-name notes, and ten directed edges. No scheduler box, API Gateway box, direct PictureService–S3 edge, direct VideoService–S3/DB edge, or database tables are actually drawn. Do not add them when reconstructing the picture, even though the prose requirements discuss additional responsibilities.

- **System boundary: Amazon Web Services.** Contains `FrontendWebApplication` (stereotype `HTML, JS, CSS`), `APIService` (`Multiple Lambdas`), `ObjectStorage` (`S3`), `Database` (`Postgres`), `PictureService` (`Lambda`), and `VideoService` (`Lambda`).
- **Separate boundary: Redis Cloud.** Contains `Cache` (`Redis`), outside the AWS cloud in the diagram.
- **External actors:** `User` (`Human`), `Webcam`, and `Webcam2` (both `Technology`).
- **Directed connections visible in the diagram:**

  | Source | Target | Arrow label |
  | --- | --- | --- |
  | User | FrontendWebApplication | GET |
  | FrontendWebApplication | APIService | GET |
  | Webcam | APIService | POST |
  | Webcam2 | APIService | POST |
  | APIService | ObjectStorage (S3) | Unlabeled |
  | APIService | Database (Postgres) | Unlabeled |
  | APIService | Cache (Redis) | GET |
  | Database | PictureService | Event (New Entry) |
  | PictureService | APIService | Unlabeled curved arrow |
  | VideoService | APIService | Event (Timebased) |

- **Important clarification:** The diagram is a high-level sketch. The FAQ below explicitly permits a suitable alternative event source for PictureService because RDS insert events may not be usable, and says VideoService should be triggered by a schedule. The drawn arrows do not specify all storage operations; user stories 23–24 and 27–30 provide those requirements.

-->

There are no specifications for the programming language. The Web Application should be accessible via a browser.

## User Groups

<!-- Source: PDF page 3 -->

There are two different user groups:

- **Webcams:** can send data to the API (via an API Key).
- **Users:** can retrieve the weather data (video + plots for a specific city)

## User Stories

1. As a user, I want to navigate to “The Weather Archive” application in the browser and see a logo and a search bar with a button. (similar to the Google Homepage).

   ![Homepage mockup: centered heading The Weather Archive; below it a wide rounded search input with a magnifying-glass icon at the left; a centered Search button below the input.](images/semester_project_2024/homepage-mockup.png)

   <!-- Image description: Reading order is application title/logo → search input → Search button. The mockup shows an empty search field; autocomplete and validation behavior are specified in the following stories, not illustrated here. -->

2. As a user, I would like to type into the search bar and to retrieve autocomplete results (topics e.g. cities) in a list.
3. As a user, I am only able to choose topics (e.g. cities) from the autocomplete.
4. As a user, I want to retrieve an error message when I am searching for a topic that is not in the autocomplete list.
5. As a user, I would like to be taken to a new site when I select a valid topic from the autocomplete and click on the search button.
6. As a user, I would like to see a heading (topic, e.g. Vienna), a video (a compilation of the time period), a plot of the metadata (temperature, humidity, air pressure - of that time period), a date-picker, and a slider to select the hour of the day on the new page.

   ![Topic-page wireframe: The Weather Archive at the upper left; centered TOPIC heading; a Video placeholder above a Plot placeholder; below them a Date-Picker showing 11/11/2022 and a horizontal Slider to select the hour.](images/semester_project_2024/topic-page-mockup.png)

   <!--
   Image description — machine-readable reconstruction specification:

   - **Canvas and coordinates:** 1012 × 624 pixels. Origin at upper left, x rightward, y downward. Boxes use `(x, y, width, height)`. The coordinates and colors below are visually estimated (approximately ±3 px); original font identity and raster antialiasing are not known. Use an Arial-like sans-serif font. Recreate the visible sketch, not a finished production UI.
   - **Browser frame:** Full-canvas browser-window outline, thin very light gray border, slightly rounded top corners (radius about 7 px). Light-gray toolbar approximately `(1, 1, 1009, 32)`, fill around `#DCDCDC`. Three low-contrast filled circles, radius about 6 px, centered at `(20, 17)`, `(41, 17)`, and `(62, 17)`. No address field, tab titles, toolbar icons, or window-control symbols inside the circles.
   - **Page background:** White/light off-white content from y≈34 to the bottom. Fine square grid at roughly 20 px intervals in both directions, very pale gray (about `#ECECEC`, 1 px). Some grid lines are slightly darker; retain a faint graph-paper appearance, not a dark table grid. Grid spans the page, including empty margins, but is covered by the opaque media placeholders and date field.
   - **Application name:** Exact text `The Weather Archive`, bold dark gray, approximately 27 px. Bounding box around `(10, 48, 278, 28)`; left aligned near the top-left of page content. This is text, not an icon. No underline or visible button border.
   - **Main alignment:** Both media rectangles share left x≈353 and right x≈658; their common horizontal center is x≈505. The heading is centered on that same x. The column is roughly 305 px wide and occupies the upper-middle of the canvas; the lower ≈130 px of the page remains empty grid.

   | Element | Approximate geometry | Exact label, typography, and appearance |
   | --- | --- | --- |
   | Topic heading | Text bounds around `(441, 92, 130, 39)`, centered at x≈505 | `TOPIC`, uppercase, black, bold, about 40 px. No panel or separator around it. |
   | Video rectangle | Outer box `(353, 134, 305, 145)` | White opaque fill, dark-gray border about 4 px. Two dark-gray diagonals, about 3–4 px, from top-left to bottom-right and top-right to bottom-left, crossing at `(505, 207)`. Exact text `Video`, regular medium gray, about 20 px, horizontally centered near x=505 with text top y≈165. Text sits above the X intersection, not at its center. |
   | Plot rectangle | Outer box `(353, 296, 305, 144)` | Same fill, border, and corner-to-corner X as the video box; crossing at `(505, 368)`. Exact text `Plot`, regular medium gray, about 20 px, centered near x=505 with text top y≈326. |
   | Date label | Text bounds around `(247, 459, 97, 20)` | Exact text `Date-Picker`, regular medium gray, about 18 px, immediately left of the date field, vertically centered with the controls. |
   | Date field | Box `(353, 446, 139, 46)` | White fill, thin gray border about 1 px, square corners. Exact value `11/11/2022`, bold gray, about 21 px, horizontally and vertically centered. No calendar icon or dropdown arrow. |
   | Hour slider | Horizontal stroke `(505, 469)` → `(655, 469)` | Dark-gray line about 4 px thick, length≈150 px. **No visible thumb/handle, ticks, numeric value, or endpoints labels.** Do not invent a slider knob. |
   | Slider label | Text bounds around `(669, 460, 190, 20)` | Exact text `Slider to select the hour`, regular medium gray, about 18 px; about 14 px to the right of the line, vertically aligned with it. |

   - **Spacing:** Video bottom y≈279 → plot top y≈296 gives about 17 px gap. Plot bottom y≈440 → date-field top y≈446 gives about 6 px gap. Date-field right x≈492 → slider start x≈505 gives about 13 px gap. Date label ends around x≈344, leaving about 9 px before the field. The controls form one horizontal row, not a stacked form. The topic heading ends just above the video rectangle.
   - **Paint order:** browser/content background → graph-paper grid → application name/topic heading → opaque white rectangles and date field → rectangle X strokes → labels/date text → slider line and its label. Media and date-field interiors must not reveal grid lines.
   - **Meaning versus visible content:** The X-marked boxes are placeholders, not playable video frames or plotted weather series. No axes, legends, units, weather values, playback controls, search bar, autocomplete list, error message, footer, or other widgets appear in this image. `TOPIC` is a placeholder for a selected city; `11/11/2022` is an example date, not a fixed requirement. Click-to-home behavior and restrictions to available dates/hours come from stories 7–9, not from visible interaction indicators.

   -->

<!-- Source: PDF page 4 -->

7. As a user, I am only able to select dates that are available.
8. As a user, I can only select hours that are available for the selected date.
9. As a user, I want to see the logo of “The Weather Archive” on the new page so that I can navigate back to the homepage when I click on it.
10. As a user, I would like to receive good (human-readable) error messages when something goes wrong.
11. As a webcam, I would like to be able to communicate via a RESTful Interface to POST data (an image, the topic, and metadata) to the API.
12. As a webcam, I want to use an API key when communicating with the API to ensure only authenticated users can POST data.
13. As a webcam, I would like to receive good error codes when something goes wrong.
14. As API, I would like to be able to store an image in an object storage.
15. As API, I want to be able to store data (image location, topic, timestamps, metadata) in a database
16. As API, I would like to be able to retrieve the data from the database
17. As API, I would like to be able to retrieve data from the S3 Bucket
18. As API, I want to be able to store data in the Redis Cache
19. As API, I would like to be able to retrieve data from the Cache
20. As API, I will not access the DB if the requested topic and time period is already in the Redis cache
21. As API, I will return the cached results if the requested topic and time period is already in the Redis cache
22. As PictureService, I want to get notified when a new entry was made to the database (e.g. image location)
23. As PictureService, I would like to be able to retrieve data from the S3 Bucket
24. As PictureService, I would like to be able to store data in the S3 Bucket
25. As PictureService, I want to be able to resize an image (compress)
26. As VideoService, I would like to be scheduled for a specific time period
27. As VideoService, I would like to be able to read the database
28. As VideoService, I would like to be able to create a video based on the images of that topic (that were sent from the webcam).
29. As VideoService, I will only create a video per time period (so a picture that was already used in a past video will not be used for the new schedule).
30. As VideoService, I want to be able to store a video in a S3 Bucket

## Evaluation

<!-- Source: PDF page 5 -->

The semester project will be evaluated based on the assessment criteria’s that are available in the Moodle course.

Please note that the following 2 assignments count as part of the semester project

### Hand-In 1: Frontend Draft

- You are required to create a draft of your frontend until the 7th unit
- The draft should be hosted on AWS and accessible from the internet
- You only need to upload screenshots from your draft implementation, but you have to do a live demo (open it in the browser & share the link) during the 7th unit
- The draft can have only static HTML and does not have to implement any user stories at this point
- You are free to modify or dismiss this frontend later during the project

### Hand-In 2: Arc42 Draft

- You can upload the full specification at this point to get feedback on your planned work
- As this is still a draft, so you don’t have to hand in all parts of the documentation. However, it should at least contain the following:
  - 4. Solution Strategy
  - 5. Building Block View

## FAQs

<!-- Source: PDF page 6 -->

### Q: Do we have to create a video for the documentation:

A: Yes. As stated in “Assessment Criteria” in Moolde, please create “A 5-minute video of the functionality of the project.” The video should be a brief walkthrough of your project. It should show

- The working frontend in the browser
- The RESTful services you expose to the internet (e.g. output of PostMan or cURL)
- An overview on AWS services from the AWS console (e.g. API Gateway, Lambdas, Buckets …)

### Q: Do we have to use Arc42 for the documentation:

A: Yes. You don’t need to fill out all parts of the template, but for the final hand in you should provide content for the following parts:

- **1.** Introduction and Goals
- **3.** Context and Scope
- **4.** Solution Strategy
- **5.** Building Block View
- **9.** Architecture Decisions

The level of detail for the documentation should be sufficient so that a person who is new to the project would understand what was developed. You can start your Building Block View (5) with the diagram from this document and then drill down to component level (Lambdas, Gateway, Buckets …). The Architecture Decisions (9) should make sure the reader understands why the solution and building blocks look the way the do.

### Q: How is PictureService and VideoService connected to the rest of the infrastructure?

The VideoService should be triggered by a schedule.

<https://docs.aws.amazon.com/AmazonCloudWatch/latest/events/RunLambdaSchedule.html>

The PictureService was originally supposed to be triggered by inserting data into the RDS database. However, due to limitations in the RDS event system, this may note be possible. You can choose any event source suitable for task.

### Q: Does our VideoService have to render the images into a video?

Yes. Your system will expect one image per webcam every 5 minutes. Thinks of an adequate timespan for rendering videos. Also make sure you render the videos in a format that can be viewed in the browser.
