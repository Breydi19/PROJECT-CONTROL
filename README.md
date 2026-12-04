# Project Control — Backend

A modular backend for engineering project management and project controls.

## Overview

The service organizes project information into dedicated domains for users, projects, schedules, work breakdown structures (WBS) and tasks.

## Architecture

- NestJS modules for users, projects, schedules, WBS and tasks.
- PostgreSQL relational storage with TypeORM.
- TypeScript application layer.

Companion interface: [Project Control Frontend](https://github.com/Breydi19/PROJECT-CONTROL-FRONTEND).

## Development

```sh
npm install
npm run start:dev
```

A configured PostgreSQL database and compatible schema are required. Review the database configuration before starting the application; never commit real credentials.

## Available checks

```sh
npm run build
npm test
npm run test:e2e
```

## Status

Development project. Production readiness, access controls and deployment configuration require separate validation.
