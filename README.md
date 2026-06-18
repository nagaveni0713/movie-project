# Movie Management Backend

Backend API for movie records with authentication, MongoDB, and Cloudinary image uploads.

## Setup

Create `.env`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/movie_management
SESSION_SECRET=your-session-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_FOLDER=movie-posters
```

Install and run:

```bash
npm install
npm start
```

## API Routes

Base URL:

```text
http://localhost:3000
```

Authentication:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

Movies:

```text
GET    /api/movies
POST   /api/movies
GET    /api/movies/:id
PATCH  /api/movies/:id
PUT    /api/movies/:id
DELETE /api/movies/:id
```

Use `multipart/form-data` for movie create/update when sending a poster image. The poster field name is `poster`.

Movie fields:

```text
title
director
releaseYear
genre
rating
description
poster
```

## Upload Poster Image

Create a movie with poster upload:

```bash
curl -X POST http://localhost:3000/api/movies ^
  -b cookies.txt ^
  -F "title=Spirited Away" ^
  -F "director=Hayao Miyazaki" ^
  -F "releaseYear=2001" ^
  -F "genre=Fantasy" ^
  -F "rating=9.5" ^
  -F "description=A young girl enters a world of spirits." ^
  -F "poster=@C:\path\to\poster.jpg"
```

Replace a movie poster:

```bash
curl -X PATCH http://localhost:3000/api/movies/MOVIE_ID ^
  -b cookies.txt ^
  -F "poster=@C:\path\to\new-poster.jpg"
```

Postman setup:

```text
Method: POST
URL: http://localhost:3000/api/movies
Body: form-data
poster: File
title: Text
director: Text
releaseYear: Text
genre: Text
rating: Text
description: Text
```

Allowed file types are image files. Maximum upload size is 5 MB.
