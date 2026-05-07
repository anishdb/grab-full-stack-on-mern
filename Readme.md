# Grab Social Media Backend

A modern social media backend built with TypeScript, Node.js, Express, and MongoDB.

---

# Features

* User Authentication
* JWT Authorization
* Password Hashing with bcrypt
* Image Upload with Cloudinary
* File Upload using Multer
* Email Support using Nodemailer
* MongoDB Database
* REST API Architecture
* TypeScript Support

---

# Tech Stack

| Technology | Usage               |
| ---------- | ------------------- |
| TypeScript | Type Safety         |
| Node.js    | Runtime Environment |
| Express.js | Backend Framework   |
| MongoDB    | Database            |
| Mongoose   | ODM for MongoDB     |
| JWT        | Authentication      |
| bcrypt     | Password Hashing    |
| Cloudinary | Media Storage       |
| Multer     | File Upload         |
| Nodemailer | Sending Emails      |

---

# Project Structure

```bash
src/
 ├── controllers
 ├── routes
 ├── models
 ├── middlewares
 ├── services
 ├── utils
 ├── config
 ├── validators
 └── index.ts
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/your-username/grab-backend.git
```

## Move Into Project

```bash
cd grab-backend
```

## Install Dependencies

```bash
npm install
```

---

# Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

---

# Scripts

```bash
npm run dev
```

Start development server.

```bash
npm run build
```

Build TypeScript project.

```bash
npm start
```

Start production server.

---

# Package Scripts

```json
"scripts": {
  "dev": "tsx watch src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js"
}
```

---

# API Features

* Authentication APIs
* User APIs
* Post APIs
* Like APIs
* Comment APIs
* Media Upload APIs

---

# Future Improvements

* Realtime Chat
* Notifications
* Redis Caching
* Docker Support
* API Documentation
* Unit Testing

---

# Author

Anish Kumar

---

# License

ISC License
