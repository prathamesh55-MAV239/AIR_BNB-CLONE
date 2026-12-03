# WanderStay — Airbnb-Inspired Travel Stay Platform

> A full-stack learning project for discovering and managing travel stays, built as part of my first full-stack development internship project.

**WanderStay** is an Airbnb-inspired accommodation listing and booking platform. The goal is to build a polished, responsive experience where guests can explore places to stay and signed-in hosts can manage listings. The project is being developed with **Node.js, Express, MongoDB, and EJS**, with authentication, image uploads, and reviews as core learning goals.

> **Project status:** In development. This repository is the starting point for the implementation and execution plan; features below describe the intended scope and should not be read as a claim that they are already complete.

## Project goals

- Build a complete full-stack application, from database models to responsive user interfaces.
- Practice RESTful routing, server-side rendering, authentication, authorization, and validation.
- Create a clean, accessible, mobile-first interface inspired by modern travel marketplaces.
- Learn to integrate third-party image storage and manage configuration securely.
- Deliver work in small, testable milestones and document decisions along the way.

## Planned features

### Guest experience
- Browse listings and view detailed property pages.
- Search and filter listings as the project develops.
- Register, sign in, and sign out securely.
- Submit, view, and remove reviews where authorized.
- Use the application on mobile, tablet, and desktop screens.

### Host experience
- Create, edit, and delete listings with title, description, location, price, and images.
- Upload and manage listing images through Cloudinary.
- Restrict listing management to the listing owner.

### Platform foundations
- Persist users, listings, and reviews in MongoDB.
- Use Passport.js for authentication and authorization flows.
- Validate incoming data and show helpful error messages.
- Keep secrets and environment-specific configuration out of version control.

> Booking, payment, messaging, maps, and other marketplace features are possible future extensions—not assumed to be part of the initial scope. Prioritize a reliable core experience before adding more features.

## Technology

| Area | Planned technology |
| --- | --- |
| Server | Node.js, Express.js |
| Views | EJS, HTML, CSS, JavaScript |
| Database | MongoDB |
| Authentication | Passport.js |
| Image storage | Cloudinary |

## Execution plan

### Phase 1 — Plan and scaffold
- [ ] Review requirements and define the minimum viable feature set.
- [ ] Scaffold the Express application and establish a clear folder structure.
- [ ] Configure environment variables and a local MongoDB connection.
- [ ] Add a shared layout, navigation, and responsive design foundation.

### Phase 2 — Listings
- [ ] Design and validate the listing data model.
- [ ] Build listing index, detail, create, edit, and delete flows.
- [ ] Add image upload and storage integration.
- [ ] Enforce ownership checks for listing changes.

### Phase 3 — Accounts and reviews
- [ ] Add registration, login, logout, and session handling.
- [ ] Protect routes that require an authenticated user.
- [ ] Add review creation and deletion with authorization checks.

### Phase 4 — Quality and delivery
- [ ] Test core flows, validation, authorization, and error handling.
- [ ] Check responsive layouts and accessibility basics.
- [ ] Add sample data or a seed script and document deployment.
- [ ] Capture screenshots and update this README to reflect implemented functionality.

## Getting started

The application setup instructions will be finalized once the application scaffold and package scripts are in place. The project is intended to run with Node.js, npm, and access to a MongoDB database. Cloudinary credentials will be needed when image upload is implemented.

When configuring the application, store credentials in a local environment file (for example, `.env`) and **never commit real secrets**. Add the environment file to `.gitignore`; provide a sanitized `.env.example` with variable names and placeholder values instead.

## Suggested project structure

The final structure may evolve as the implementation takes shape. A practical starting point is:

```text
.
├── app.js                 # Express application setup
├── server.js              # Application entry point
├── models/                # MongoDB models
├── routes/                # Express routes
├── controllers/           # Request handlers
├── views/                 # EJS templates and partials
├── public/                # CSS, client-side JavaScript, and static assets
├── middleware/            # Authentication, authorization, and error handling
├── utils/                 # Shared helpers
├── .env.example           # Documented environment variable names (no secrets)
└── README.md
```

## Product direction

The aim is to learn from the familiar patterns of travel-booking products while creating an original implementation: use your own project identity, code, copy, and visual details rather than copying protected branding or assets. For a strong submission, focus first on the essential user journeys, responsive behavior, accessibility, security, and a clear demonstration of what you built. A smaller, complete, well-tested product is usually more compelling than a large collection of unfinished features.

## Contributing and feedback

This is an internship learning project. Suggestions, bug reports, and constructive feedback are welcome through GitHub Issues. Please include clear reproduction steps for bugs.

## License

This project is distributed under the license in [`LICENSE`](LICENSE).

---

**Author:** [prathamesh55-MAV239](https://github.com/prathamesh55-MAV239)

*This is an independent educational project inspired by travel-listing platforms. It is not affiliated with or endorsed by Airbnb, Inc.*
